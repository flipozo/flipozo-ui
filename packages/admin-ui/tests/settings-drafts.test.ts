import { describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { h, nextTick, ref } from 'vue'
import {
  SiteSettingsView,
  SocialLoginSettingsView,
  type SocialProviderConfig,
  type SaveSocialLoginPayload,
} from '../src'

const site = { brandName: 'Initial', supportEmail: 'sales@site.test' }
const google: SocialProviderConfig = {
  id: 'google',
  name: 'Google',
  subtitle: 'OAuth',
  idLabel: 'Google ID',
  secretLabel: 'Google secret',
  idPlaceholder: 'Enter identifier',
  enabled: true,
  clientId: 'old',
  hasClientSecret: true,
  redirectUrl: '/callback',
}

describe('site settings draft', () => {
  it('refreshes untouched fields without discarding edits on local or remote branding updates', async () => {
    const data = ref({ ...site, logoUrl: '' })
    const w = mount(SiteSettingsView, { props: { modelValue: data.value } })
    const brand = w.get('input[type=text]')
    await brand.setValue('Draft')
    data.value.logoUrl = '/logo.png'
    await nextTick()
    expect(brand.element).toHaveProperty('value', 'Draft')
    await w.setProps({ modelValue: { ...site, supportEmail: 'new@site.test', logoUrl: '' } })
    expect(brand.element).toHaveProperty('value', 'Draft')
    expect(w.get('input[type=email]').element).toHaveProperty('value', 'new@site.test')
    await w.setProps({ modelValue: { ...site, brandName: 'Draft' } })
    await w.setProps({ modelValue: { ...site, brandName: 'Updated' } })
    expect(brand.element).toHaveProperty('value', 'Updated')
    w.unmount()
  })
  it('uses native validation through top, slot, exposed and direct submissions, and blocks duplicates', async () => {
    const w = mount(SiteSettingsView, { props: { modelValue: site }, attachTo: document.body })
    await w.get('input[type=email]').setValue('invalid')
    await w.get('button').trigger('click')
    w.vm.save()
    await w.get('form').trigger('submit')
    expect(w.emitted('save')).toBeUndefined()
    await w.get('input[type=email]').setValue('valid@site.test')
    w.vm.save()
    w.vm.save()
    expect(w.emitted('save')).toHaveLength(1)
    await w.setProps({ saving: true })
    w.vm.save()
    await w.get('form').trigger('submit')
    expect(w.emitted('save')).toHaveLength(1)
    w.unmount()
    const custom = mount(SiteSettingsView, {
      props: { modelValue: site },
      attachTo: document.body,
      slots: {
        actions: ({ save }: { save: () => void }) =>
          h('button', { type: 'button', onClick: save }, 'Custom'),
      },
    })
    await custom.get('input[type=email]').setValue('invalid')
    await custom.get('button').trigger('click')
    expect(custom.emitted('save')).toBeUndefined()
    custom.unmount()
  })
  it('waits for allowed choices and refuses stale server values', async () => {
    const w = mount(SiteSettingsView, {
      props: {
        modelValue: site,
        currencies: [],
        contentWidthOptions: [],
        currencyFormatOptions: [],
      },
    })
    const submit = () => w.get('form').trigger('submit')
    await submit()
    expect(w.emitted('save')).toBeUndefined()
    await w.setProps({
      currencies: [{ code: 'NZD', name: 'Dollar' }],
      contentWidthOptions: [{ value: '900px', label: 'Narrow' }],
      currencyFormatOptions: [{ value: 'code_after', label: 'Code' }],
    })
    await submit()
    expect(w.emitted('save')?.[0]?.[0]).toMatchObject({
      checkoutCurrency: 'NZD',
      currencyFormat: 'code_after',
      containerWidth: '900px',
    })
    await w.setProps({
      modelValue: {
        ...site,
        checkoutCurrency: 'CAD',
        containerWidth: '1200px',
        currencyFormat: 'code_before',
      },
    })
    expect(w.text()).toContain('CAD is unavailable')
    expect(w.text()).toContain('1200px is unavailable')
    expect(w.text()).toContain('code_before is unavailable')
    await submit()
    expect(w.emitted('save')).toHaveLength(1)
    w.unmount()
  })
  it('links names to fields and gives asset actions unique names', () => {
    const w = mount(SiteSettingsView, {
      props: {
        modelValue: { ...site, logoUrl: 'logo.png' },
        brandNamePlaceholder: '',
        supportEmailPlaceholder: '',
      },
    })
    for (const [label, type] of [
      ['Brand Name', 'text'],
      ['Support Email', 'email'],
    ]) {
      const id = w.get('input[type=' + type + ']').attributes('id')
      expect(w.get('label[for="' + id + '"]').text()).toBe(label)
    }
    expect(w.get('[aria-label="Remove light site logo"]').text()).toBe('Remove')
    expect(w.find('[aria-label="Add Media for dark site logo"]').exists()).toBe(true)
    expect(w.find('[aria-label="Add Media for favicon"]').exists()).toBe(true)
    w.unmount()
  })
})
describe('social login draft', () => {
  it('reconciles by provider ID and forgets removed providers', async () => {
    const w = mount(SocialLoginSettingsView, { props: { enabled: true, providers: [google] } })
    await w.get('input[type=text]').setValue('edited')
    await w.get('input[type=password]').setValue('draft')
    await w.setProps({
      providers: [
        { ...google, id: 'second' },
        { ...google, clientId: 'server' },
      ],
    })
    const input = w.findAll('input[type=password]')[1]!
    expect(input.element).toHaveProperty('value', 'draft')
    expect(w.get('label[for="' + input.attributes('id') + '"]').text()).toBe('Google secret')
    expect(w.findAll('input[type=text]')[1]!.element).toHaveProperty('value', 'edited')
    await w.setProps({ providers: [] })
    await w.setProps({ providers: [google] })
    expect(w.get('input[type=password]').element).toHaveProperty('value', '')
    expect(w.get('input[type=text]').element).toHaveProperty('value', 'old')
    w.unmount()
  })
  it('keeps a new secret through a failed request and clears only the confirmed value', async () => {
    const saving = ref(false),
      errors = ref<Record<string, string>>({})
    const requests: SaveSocialLoginPayload[] = []
    const w = mount({
      setup: () => () =>
        h(SocialLoginSettingsView, {
          enabled: true,
          providers: [{ ...google }],
          saving: saving.value,
          errors: errors.value,
          onSave: (data: SaveSocialLoginPayload) => {
            saving.value = true
            requests.push(data)
          },
        }),
    })
    const view = w.getComponent(SocialLoginSettingsView)
    const secret = w.get('input[type=password]')
    await secret.setValue('replacement')
    await w.get('form').trigger('submit')
    view.vm.save()
    await w.get('form').trigger('submit')
    expect(requests).toHaveLength(1)
    errors.value = { 'google.clientSecret': 'Retry' }
    saving.value = false
    await flushPromises()
    expect(secret.element).toHaveProperty('value', 'replacement')
    errors.value = {}
    await w.get('form').trigger('submit')
    expect(requests[1]?.providers.google?.clientSecret).toBe('replacement')
    saving.value = false
    await flushPromises()
    expect(secret.element).toHaveProperty('value', '')
    await secret.setValue('another')
    await w.get('form').trigger('submit')
    await secret.setValue('newer')
    saving.value = false
    await flushPromises()
    expect(secret.element).toHaveProperty('value', 'newer')
    w.unmount()
  })
})
