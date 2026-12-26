import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { PaymentGatewaysView, type PaymentGatewayItem } from '../src'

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
