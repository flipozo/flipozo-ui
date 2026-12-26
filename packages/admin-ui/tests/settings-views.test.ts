import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import {
  SiteSettingsView,
  SocialLoginSettingsView,
  type SiteSettingsData,
  type SocialProviderConfig,
} from '../src'

const sampleGeneral: SiteSettingsData = {
  brandName: 'Acme Store',
  supportEmail: 'help@acme.test',
  logoUrl: 'https://example.com/light.png',
  logoDarkUrl: 'https://example.com/dark.png',
  faviconUrl: 'https://example.com/fav.ico',
  checkoutCurrency: 'USD',
  numberFormat: 'comma_dot',
  currencyFormat: 'symbol_before',
  containerWidth: '1366px',
}

const sampleProviders: SocialProviderConfig[] = [
  {
    id: 'google',
    name: 'Google',
    subtitle: 'Needs an app you create in Google Cloud Console.',
    idLabel: 'Google Client ID',
    secretLabel: 'Google Client Secret',
    idPlaceholder: 'Google Client ID',
    enabled: true,
    clientId: 'google-id-123',
    hasClientSecret: true,
    redirectUrl: 'https://example.com/auth/google/callback',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Needs an Instagram app from the Meta developer dashboard.',
    idLabel: 'Instagram App ID',
    secretLabel: 'Instagram App Secret',
    idPlaceholder: 'Instagram App ID',
    enabled: true,
    clientId: '',
    hasClientSecret: false,
    redirectUrl: 'https://example.com/auth/instagram/callback',
  },
]

describe('SiteSettingsView', () => {
  it('renders brand/media fields, supports configurable options, and emits remove-asset and save payload', async () => {
    const onSave = vi.fn()
    const onRemove = vi.fn()
    const wrapper = mount(SiteSettingsView, {
      props: {
        modelValue: sampleGeneral,
        contentWidthOptions: [
          { value: '1200px', label: '1200px' },
          { value: '1366px', label: '1366px (Default)' },
        ],
        logoAccept: 'image/png,image/svg+xml',
        faviconAccept: 'image/x-icon',
        saveLabel: 'Save Changes',
        onSave,
        onRemoveAsset: onRemove,
      },
    })

    expect(wrapper.text()).toContain('Brand Name')
    expect(wrapper.text()).toContain('Support Email')
    expect(wrapper.text()).toContain('Site Logo (Light Background)')
    expect(wrapper.text()).toContain('Site Logo (Dark Background)')
    expect(wrapper.text()).toContain('Favicon')
    expect(wrapper.text()).toContain('1200px')
    expect(wrapper.text()).toContain('Save Changes')
    expect(wrapper.text()).not.toContain('Social Media & Review Links')

    const fileInputs = wrapper.findAll('input[type="file"]')
    expect(fileInputs[0]!.attributes('accept')).toBe('image/png,image/svg+xml')
    expect(fileInputs[1]!.attributes('accept')).toBe('image/png,image/svg+xml')
    expect(fileInputs[2]!.attributes('accept')).toBe('image/x-icon')

    const removeButtons = wrapper.findAll('button').filter((b) => b.text().trim() === 'Remove')
    expect(removeButtons).toHaveLength(3)
    await removeButtons[0]!.trigger('click')
    await removeButtons[1]!.trigger('click')
    await removeButtons[2]!.trigger('click')
    expect(onRemove).toHaveBeenNthCalledWith(1, 'light')
    expect(onRemove).toHaveBeenNthCalledWith(2, 'dark')
    expect(onRemove).toHaveBeenNthCalledWith(3, 'favicon')

    await wrapper.find('form').trigger('submit.prevent')
    expect(onSave).toHaveBeenCalledWith({
      brandName: 'Acme Store',
      supportEmail: 'help@acme.test',
      checkoutCurrency: 'USD',
      numberFormat: 'comma_dot',
      currencyFormat: 'symbol_before',
      containerWidth: '1366px',
    })
  })
})

describe('SocialLoginSettingsView', () => {
  it('hides providers when master toggle is off and shows Ready/Not set up yet badges when on', async () => {
    const onSave = vi.fn()
    const wrapper = mount(SocialLoginSettingsView, {
      props: {
        enabled: true,
        providers: sampleProviders,
        onSave,
      },
    })

    expect(wrapper.text()).toContain('Google')
    expect(wrapper.text()).toContain('Ready')
    expect(wrapper.text()).toContain('Instagram')
    expect(wrapper.text()).toContain('Not set up yet')
    expect(wrapper.text()).toContain('https://example.com/auth/google/callback')
    expect(wrapper.text()).toContain('Saved securely (leave blank to keep current).')

    const secretInput = wrapper.find('input[type="password"]')
    expect(secretInput.attributes('placeholder')).toBe('••••••••••••')
    await secretInput.setValue('new-secret-value')
    await wrapper.find('form').trigger('submit.prevent')
    await nextTick()

    expect(onSave).toHaveBeenCalledWith({
      enabled: true,
      providers: {
        google: {
          enabled: true,
          clientId: 'google-id-123',
          clientSecret: 'new-secret-value',
        },
        instagram: {
          enabled: true,
          clientId: '',
          clientSecret: '',
        },
      },
    })
    // Secret input clears immediately after save
    expect((secretInput.element as HTMLInputElement).value).toBe('')

    await wrapper.setProps({ enabled: false })
    await nextTick()
    expect(wrapper.text()).not.toContain('Google Client ID')
    expect(wrapper.text()).not.toContain('Instagram App ID')
  })
})
