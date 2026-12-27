import { describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mount } from '@vue/test-utils'
import {
  PaymentGatewayCredentials,
  PaymentGatewayCustomization,
  PaymentGatewaysView,
  type PaymentGatewayItem,
} from '../src'

const sampleGateways: PaymentGatewayItem[] = [
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Cards and wallets worldwide.',
    enabled: true,
    mode: 'live',
    webhookUrl: 'https://example.com/webhooks/stripe',
    webhookInstructions: 'Enable checkout.session.completed.',
    credentials: {
      live: {
        fields: [
          { key: 'publishable_key', label: 'Publishable Key', placeholder: 'pk_live_...' },
          { key: 'secret_key', label: 'Secret Key', type: 'secret', saved: true },
        ],
        values: { publishable_key: 'pk_live_123' },
      },
      test: {
        fields: [
          { key: 'publishable_key', label: 'Publishable Key', placeholder: 'pk_test_...' },
          { key: 'secret_key', label: 'Secret Key', type: 'secret', saved: false },
        ],
        values: { publishable_key: 'pk_test_456' },
      },
    },
    customization: {
      label: 'Card (Stripe)',
      logoUrl: 'https://example.com/stripe.png',
      checkoutInstructions: '<p>Pay securely</p>',
      thankYouInstructions: '<p>Thanks!</p>',
    },
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'PayPal balance and cards.',
    enabled: false,
    mode: 'test',
    sandboxLabel: true,
    credentials: {
      live: {
        fields: [{ key: 'client_id', label: 'Client ID' }],
        values: {},
      },
      test: {
        fields: [{ key: 'client_id', label: 'Client ID' }],
        values: { client_id: 'sb-123' },
      },
    },
    customization: {
      label: 'PayPal',
      checkoutInstructions: '',
      thankYouInstructions: '',
    },
  },
]

describe('PaymentGatewaysView', () => {
  it('renders list view with Active/Disabled badges and emits select', async () => {
    const onSelect = vi.fn()
    const wrapper = mount(PaymentGatewaysView, {
      props: {
        gateways: sampleGateways,
        onSelect,
      },
    })

    expect(wrapper.find('img[alt="Stripe"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Active')
    expect(wrapper.find('img[alt="PayPal"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Disabled')

    const manageBtns = wrapper.findAll('button').filter((b) => b.text().trim() === 'Manage')
    await manageBtns[0]!.trigger('click')
    expect(onSelect).toHaveBeenCalledWith('stripe')
  })

  it('renders credentials view with Live/Test tabs, masked secret toggle, and webhook URL', async () => {
    const onOpenDesign = vi.fn()
    const onSave = vi.fn()
    const wrapper = mount(PaymentGatewaysView, {
      props: {
        gateways: sampleGateways,
        selectedId: 'stripe',
        subView: 'credentials',
        onOpenDesign,
        onSaveCredentials: onSave,
      },
    })

    expect(wrapper.text()).toContain('Your Store is in Live mode')
    expect(wrapper.text()).toContain('https://example.com/webhooks/stripe')
    expect(wrapper.text()).toContain('Stored encrypted. Leave blank to keep existing key.')

    const secretInput = wrapper.find('input[type="password"]')
    expect(secretInput.exists()).toBe(true)
    expect(secretInput.attributes('placeholder')).toBe('••••••••••••••••••••••••')

    await wrapper.find('button[aria-label="Show Secret Key"]').trigger('click')
    expect(wrapper.find('input[type="text"][autocomplete="new-password"]').exists()).toBe(true)

    // Switch to Test tab resets secret visibility and updates mode text
    const testTab = wrapper
      .findAll('[role="tab"]')
      .find((t) => t.text().includes('Test credentials'))!
    await testTab.trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('Your Store is in Test mode')
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)

    // Save emits payload with test mode
    await wrapper.find('form').trigger('submit.prevent')
    expect(onSave).toHaveBeenCalledWith(
      'stripe',
      expect.objectContaining({
        mode: 'test',
        values: expect.objectContaining({ publishable_key: 'pk_test_456', secret_key: '' }),
      }),
    )

    // Edit button emits open-design
    await wrapper
      .findAll('button')
      .find((b) => b.text().trim() === 'Edit')!
      .trigger('click')
    expect(onOpenDesign).toHaveBeenCalledWith('stripe')
  })

  it('renders customization view and emits removeLogo on save', async () => {
    const onBack = vi.fn()
    const onSave = vi.fn()
    const wrapper = mount(PaymentGatewaysView, {
      props: {
        gateways: sampleGateways,
        selectedId: 'stripe',
        subView: 'customization',
        onBackToGateway: onBack,
        onSaveCustomization: onSave,
      },
    })

    expect(wrapper.text()).toContain('Customization')
    expect(wrapper.text()).toContain('Checkout Label')
    expect(wrapper.text()).toContain('Checkout Logo')

    await wrapper
      .findAll('button')
      .find((b) => b.text().trim() === 'Remove')!
      .trigger('click')
    await wrapper.find('form').trigger('submit.prevent')

    expect(onSave).toHaveBeenCalledWith(
      'stripe',
      expect.objectContaining({
        label: 'Card (Stripe)',
        removeLogo: true,
        logoUrl: undefined,
      }),
    )

    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Back to Gateway Settings'))!
      .trigger('click')
    expect(onBack).toHaveBeenCalledWith('stripe')
  })
})

describe('Gateway refresh and save', () => {
  it('refreshes untouched public values while preserving edited fields and plan IDs', async () => {
    const gateway = reactive(structuredClone(sampleGateways[0]!))
    const live = gateway.credentials.live
    live.planPrices = [{ key: 'yearly', label: 'Yearly', placeholder: 'price-id' }]
    live.planPriceValues = { yearly: 'old' }
    live.values.secret_key = 'must not render'
    const view = mount(PaymentGatewayCredentials, { props: { gateway } })
    const key = () => view.get<HTMLInputElement>('input[placeholder="pk_live_..."]')
    const secret = () => view.get<HTMLInputElement>('input[autocomplete="new-password"]')
    const plan = () => view.get<HTMLInputElement>('input[placeholder="price-id"]')
    expect(secret().element.value).toBe('')
    await plan().setValue('custom')
    await secret().setValue('draft-secret')
    live.values.publishable_key = 'new'
    live.planPriceValues.yearly = 'remote'
    await nextTick()
    expect(key().element.value).toBe('new')
    expect(plan().element.value).toBe('custom')
    expect(secret().element.value).toBe('draft-secret')
    await key().setValue('local')
    live.values.publishable_key = 'newer'
    await nextTick()
    expect(key().element.value).toBe('local')
    await view.get('[aria-label="Show Secret Key"]').trigger('click')
    await view.findAll('[role=tab]')[1]!.trigger('click')
    expect(secret().element.type).toBe('password')
    expect(secret().element.value).toBe('')
    await secret().setValue('test secret')
    await view.findAll('[role=tab]')[0]!.trigger('click')
    expect(secret().element.value).toBe('')
    await secret().setValue('private')
    await view.setProps({ gateway: { ...sampleGateways[0]!, id: 'new-account' } })
    expect(secret().element.value).toBe('')
    expect(key().element.value).toBe('pk_live_123')
    view.unmount()
  })

  it('uses native validation for both save buttons while allowing an unchanged saved secret', async () => {
    const gateway = structuredClone(sampleGateways[0]!)
    for (const field of gateway.credentials.live.fields) field.required = true
    gateway.credentials.live.values.publishable_key = ''
    const onSaveCredentials = vi.fn()
    const view = mount(PaymentGatewaysView, {
      props: { gateways: [gateway], selectedId: gateway.id, onSaveCredentials },
      attachTo: document.body,
    })
    const headerSave = view.findAll('button').find((btn) => btn.text().endsWith('Save'))!
    await headerSave.trigger('click')
    await view.get('form').trigger('submit')
    expect(onSaveCredentials).not.toHaveBeenCalled()
    await view.get('input[autocomplete="off"]').setValue('new-key')
    await headerSave.trigger('click')
    expect(onSaveCredentials).toHaveBeenCalledOnce()
    view.unmount()
  })

  it('blocks duplicate credential submits and clears a secret only after success', async () => {
    const onSave = vi.fn()
    const view = mount(PaymentGatewayCredentials, {
      props: { gateway: sampleGateways[0]!, onSave },
    })
    const secret = () => view.get<HTMLInputElement>('input[autocomplete="new-password"]')
    await secret().setValue('retry')
    const form = view.get('form')
    await Promise.all([
      form.trigger('submit'),
      form.trigger('submit'),
      view.setProps({ saving: true }),
    ])
    await form.trigger('submit')
    expect(onSave).toHaveBeenCalledOnce()
    await view.setProps({ saving: false, errors: { secret_key: 'Rejected' } })
    expect(secret().element.value).toBe('retry')
    await Promise.all([form.trigger('submit'), view.setProps({ saving: true, errors: {} })])
    expect(onSave).toHaveBeenCalledTimes(2)
    expect(secret().element.value).toBe('retry')
    await view.setProps({ saving: false })
    expect(secret().element.value).toBe('')
    view.unmount()
  })

  it('retains a checkout label across a logo refresh, submits once and resets on account change', async () => {
    const gateway = sampleGateways[0]!
    const onSave = vi.fn()
    const view = mount(PaymentGatewayCustomization, { props: { gateway, onSave } })
    const label = () => view.get<HTMLInputElement>('input[type="text"]')
    await label().setValue('Custom')
    await view.setProps({
      gateway: {
        ...gateway,
        customization: {
          ...gateway.customization,
          logoUrl: '/updated.png',
          checkoutInstructions: 'Updated',
        },
      },
    })
    expect(label().element.value).toBe('Custom')
    const form = view.get('form')
    await Promise.all([form.trigger('submit'), form.trigger('submit')])
    expect(onSave).toHaveBeenCalledOnce()
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        label: 'Custom',
        logoUrl: '/updated.png',
        checkoutInstructions: 'Updated',
      }),
    )
    await view.setProps({ gateway: sampleGateways[1]! })
    expect(label().element.value).toBe('PayPal')
    view.unmount()
  })
})

describe('Gateway ordering', () => {
  it('emits the same IDs and position by keyboard, tap and drag, and respects boundaries', async () => {
    const reorder = vi.fn()
    const view = mount(PaymentGatewaysView, {
      props: { gateways: sampleGateways, onReorder: reorder },
    })
    const handle = view.get('[aria-label^="Reorder Stripe"]')
    await handle.trigger('keydown', { key: 'ArrowUp' })
    await view.get('[aria-label="Move PayPal down"]').trigger('click')
    expect(reorder).not.toHaveBeenCalled()
    await handle.trigger('keydown', { key: 'ArrowDown' })
    expect(view.get('[role=status]').text()).toBe('Moved Stripe to position 2 of 2')
    await view.get('[aria-label="Move Stripe down"]').trigger('click')
    const rows = view.findAll('[draggable=true]')
    await rows[0]!.trigger('dragstart')
    await rows[1]!.trigger('drop')
    expect(reorder.mock.calls).toEqual(Array.from({ length: 3 }, () => [['paypal', 'stripe']]))
    expect(sampleGateways[0]!.id).toBe('stripe')
    view.unmount()
  })
})
