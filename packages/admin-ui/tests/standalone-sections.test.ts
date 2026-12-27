import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { effectScope, ref, shallowRef } from 'vue'
import {
  BrandingSettings,
  ContentWidthSettings,
  SiteSettingsView,
  StoreFormattingSettings,
  useMediaOperations,
  type MediaAsset,
  type MediaLibraryServer,
} from '../src'

describe('site settings sections', () => {
  it('saves only branding and forwards the selected asset variant', async () => {
    const w = mount(BrandingSettings, {
      props: { modelValue: { brandName: 'Initial', logoUrl: 'light.svg' }, faviconAccept: '.ico' },
    })
    expect(w.findAll('form')).toHaveLength(1)
    expect(w.text()).not.toContain('Checkout Currency')
    await w.get('input[type=text]').setValue('  Edited  ')
    await w.get('input[type=email]').setValue('invalid')
    await w.get('form').trigger('submit')
    expect(w.emitted('save')).toBeUndefined()
    await w.get('input[type=email]').setValue('sales@example.com')
    await w.get('form').trigger('submit')
    expect(w.emitted('save')).toEqual([
      [{ brandName: 'Edited', supportEmail: 'sales@example.com' }],
    ])
    await w.get('[aria-label="Remove light site logo"]').trigger('click')
    expect(w.emitted('remove-asset')).toEqual([['light']])
    const favicon = w.get('[aria-label="Choose favicon"]')
    expect(favicon.attributes('accept')).toBe('.ico')
    const file = new File(['data'], 'icon.ico')
    Object.defineProperty(favicon.element, 'files', { value: [file] })
    await favicon.trigger('change')
    expect(w.emitted('upload-asset')).toEqual([['favicon', file]])
    w.unmount()
  })
  it('validates only the choices in each independent form', async () => {
    const store = mount(StoreFormattingSettings, {
      props: { modelValue: { checkoutCurrency: 'EUR' }, currencies: [] },
    })
    await store.get('form').trigger('submit')
    expect(store.emitted('save')).toBeUndefined()
    await store.setProps({ currencies: [{ code: 'EUR', name: 'Euro' }] })
    await store.get('form').trigger('submit')
    expect(store.emitted('save')).toEqual([
      [{ checkoutCurrency: 'EUR', numberFormat: 'comma_dot', currencyFormat: 'symbol_before' }],
    ])
    const width = mount(ContentWidthSettings, {
      props: { modelValue: { containerWidth: '1440px' } },
    })
    await width.get('form').trigger('submit')
    expect(width.emitted('save')).toEqual([[{ containerWidth: '1440px' }]])
    width.unmount()
    store.unmount()
  })
  it('retains a single combined form and forwards dark logo uploads', async () => {
    const w = mount(SiteSettingsView, { props: { modelValue: { brandName: 'Shop' } } })
    expect(w.findAll('form')).toHaveLength(1)
    const file = new File(['data'], 'logo.svg')
    const dark = w.get('[aria-label="Choose dark site logo"]')
    Object.defineProperty(dark.element, 'files', { value: [file] })
    await dark.trigger('change')
    expect(w.emitted('upload-asset')).toEqual([['dark', file]])
    await w.get('form').trigger('submit')
    expect(w.emitted('save')).toEqual([
      [
        {
          brandName: 'Shop',
          supportEmail: '',
          checkoutCurrency: 'USD',
          numberFormat: 'comma_dot',
          currencyFormat: 'symbol_before',
          containerWidth: '1366px',
        },
      ],
    ])
    w.unmount()
  })
})

const photo: MediaAsset = {
  id: 'a',
  name: 'a.png',
  kind: 'image',
  mime: 'image/png',
  size: 10,
  folder: '',
  alt: '',
  caption: '',
  title: 'Original',
  url: '/a.png',
  uploadedAt: '2026-02-10',
}
describe('useMediaOperations without a view or provider', () => {
  it('shares filters and selection with local mutations', async () => {
    const assets = ref([photo, { ...photo, id: 'b' }])
    const onDeleteAssets = vi.fn()
    const onCreateFolder = vi.fn()
    const picker = useMediaOperations(assets, { onDeleteAssets, onCreateFolder })
    await picker.createFolder(' Banners ')
    expect(onCreateFolder).toHaveBeenCalledWith('Banners')
    await picker.createFolder('banners')
    expect(picker.folderError.value).toContain('already exists')
    await picker.saveAsset('a', { folder: 'Banners', alt: 'Edited' })
    expect(picker.filteredAssets.value).toEqual([{ ...photo, folder: 'Banners', alt: 'Edited' }])
    picker.toggleSelectAll(true)
    await picker.deleteAssets(['a', 'a', 'missing'])
    expect(picker.selectedIds.value).toEqual([])
    expect(onDeleteAssets).toHaveBeenCalledWith(['a'])
    expect(assets.value.map((a) => a.id)).toEqual(['b'])
  })
  it('preserves newer rows, rejects overlapping actions and supports retry after failure', async () => {
    const assets = ref([photo])
    let finish!: (asset: MediaAsset) => void
    const delayed = new Promise<MediaAsset>((resolve) => {
      finish = resolve
    })
    const server = {
      save: vi.fn().mockRejectedValueOnce(new Error()).mockReturnValueOnce(delayed),
      delete: vi.fn(),
      createFolder: vi.fn(),
    }
    const picker = useMediaOperations(assets, { server })
    expect(await picker.saveAsset('a', { title: 'New' })).toBeNull()
    expect(picker.saveError.value).toContain('try again')
    expect(assets.value).toEqual([photo])
    const request = picker.saveAsset('a', { title: 'New' })
    expect(picker.pending.value).toBe('save')
    expect(await picker.deleteAssets(['a'])).toBeNull()
    expect(server.delete).not.toHaveBeenCalled()
    assets.value = [photo, { ...photo, id: 'b' }]
    finish({ ...photo, title: 'Server' })
    await request
    expect(assets.value.map((a) => a.title)).toEqual(['Server', 'Original'])
    expect(picker.pending.value).toBeNull()
    expect(picker.saveError.value).toBe('')
  })
  it('ignores late results on server replacement and disposal', async () => {
    const assets = ref([photo])
    const server = shallowRef<MediaLibraryServer>({
      save: vi.fn(),
      delete: async () => {},
      createFolder: async (name) => ({ id: '1', name }),
    })
    const scope = effectScope()
    const picker = scope.run(() => useMediaOperations(assets, { server }))!
    const request = picker.deleteAssets(['a'])
    server.value = { ...server.value }
    expect(await request).toBeNull()
    expect(assets.value).toEqual([photo])
    const create = picker.createFolder('New')
    scope.stop()
    expect(await create).toBeNull()
    expect(picker.folderRecords.value).toEqual([])
  })
})
