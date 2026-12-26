import { describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import {
  AdminUiProvider,
  FileUpload,
  MediaGrid,
  MediaInspectorSheet,
  MediaLibraryView,
  MediaList,
  MediaQuotaBar,
  MediaToolbar,
  MediaUploadDialog,
  type MediaAsset,
} from '../src'

const sampleAssets: MediaAsset[] = [
  {
    id: 'm1',
    name: 'hero.png',
    title: 'Hero Image',
    kind: 'image',
    mime: 'image/png',
    size: 1024,
    folder: 'Marketing',
    alt: 'Hero alt',
    caption: '',
    url: 'https://example.com/hero.png',
    uploadedAt: '2026-12-20',
  },
  {
    id: 'm2',
    name: 'private-contract.pdf',
    title: 'Private Contract',
    kind: 'document',
    mime: 'application/pdf',
    size: 2048,
    folder: 'Legal',
    alt: '',
    caption: '',
    url: '',
    uploadedAt: '2026-12-21',
  },
]

function mountInProvider(render: () => ReturnType<typeof h>) {
  return mount(AdminUiProvider, {
    props: {
      config: { appName: 'Test', storageKey: 'test-media-mod', navigation: [] },
    },
    slots: { default: render },
  })
}

describe('Modular media-library components', () => {
  it('hides quota bar by default in MediaLibraryView (no fake 100 MB limit)', () => {
    const wrapper = mountInProvider(() =>
      h(MediaLibraryView, {
        modelValue: sampleAssets,
      }),
    )

    expect(wrapper.text()).not.toContain('of 100 MB used')
    expect(wrapper.text()).not.toContain('used')
    wrapper.unmount()
  })

  it('renders MediaQuotaBar accurately with and without quotaBytes', () => {
    const withQuota = mountInProvider(() =>
      h(MediaLibraryView, {
        modelValue: sampleAssets,
        showQuota: true,
        usedBytes: 123456,
        quotaBytes: 104857600,
      }),
    )
    expect(withQuota.text()).toContain('121 KB')
    expect(withQuota.text()).toContain('of 100 MB used')
    expect(withQuota.findComponent(MediaQuotaBar).find('[role="progressbar"]').exists()).toBe(true)
    withQuota.unmount()

    const withoutQuota = mountInProvider(() =>
      h(MediaLibraryView, {
        modelValue: sampleAssets,
        showQuota: true,
        usedBytes: 123456,
      }),
    )
    expect(withoutQuota.text()).toContain('121 KB')
    expect(withoutQuota.text()).toContain('used')
    expect(withoutQuota.text()).not.toContain('of 100')
    expect(withoutQuota.findComponent(MediaQuotaBar).find('[role="progressbar"]').exists()).toBe(
      false,
    )
    withoutQuota.unmount()
  })

  it('MediaGrid and MediaList handle selection, private fallback, and toggle-all emits', async () => {
    const onSelect = vi.fn()
    const onToggle = vi.fn()
    const grid = mount(MediaGrid, {
      props: {
        assets: sampleAssets,
        selectedIds: ['m1'],
        onSelect,
        onToggleSelect: onToggle,
      },
    })
    expect(grid.find('img[src="https://example.com/hero.png"]').exists()).toBe(true)
    expect(grid.findAll('img')).toHaveLength(1)
    await grid
      .findAll('button')
      .find((b) => b.text().includes('Private Contract'))!
      .trigger('click')
    expect(onSelect).toHaveBeenCalledWith(sampleAssets[1])
    grid.unmount()

    const onToggleAll = vi.fn()
    const list = mount(MediaList, {
      props: {
        assets: sampleAssets,
        selectedIds: [],
        onToggleAll,
      },
    })
    expect(list.text()).toContain('Private Contract')
    expect(list.text()).toContain('Legal')
    expect(list.text()).toContain('2026-12-21')
    await list.get('[aria-label="Select all media assets"]').trigger('click')
    expect(onToggleAll).toHaveBeenCalledWith(true)
    list.unmount()
  })

  it('drops hidden selections and tracks folder and asset changes from the parent', async () => {
    const folders = ref(['Archive'])
    const assets = ref(sampleAssets)
    const wrapper = mountInProvider(() =>
      h(MediaLibraryView, { modelValue: assets.value, folders: folders.value }),
    )
    const grid = wrapper.getComponent(MediaGrid)
    const toolbar = wrapper.getComponent(MediaToolbar)
    grid.vm.$emit('toggle-select', 'm1')
    await nextTick()
    expect(wrapper.text()).toContain('Delete Selected (1)')
    toolbar.vm.$emit('update:kind', 'document')
    await nextTick()
    expect(wrapper.text()).not.toContain('Delete Selected')
    grid.vm.$emit('select', sampleAssets[1]!)
    await nextTick()
    expect(wrapper.getComponent(MediaInspectorSheet).props('open')).toBe(true)
    assets.value = []
    folders.value = ['Shared']
    await nextTick()
    expect(wrapper.getComponent(MediaInspectorSheet).props('open')).toBe(false)
    expect(toolbar.props('folders')).toEqual(['all', 'Shared'])
    wrapper.unmount()
  })

  it('retains failed uploads for retry and discards cancelled files', async () => {
    const file = new File(['data'], 'new.pdf', { type: 'application/pdf' })
    const wrapper = mount(MediaUploadDialog, {
      props: { open: true, folders: ['Brand', 'Legal'], defaultFolder: 'Legal' },
    })
    await nextTick()
    wrapper.getComponent(FileUpload).vm.$emit('update:modelValue', [{ id: 'file', file }])
    await nextTick()
    const submit = () =>
      Array.from(document.body.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Upload (1)'),
      )
    submit()!.click()
    expect(wrapper.emitted('upload')).toEqual([[{ files: [file], folder: 'Legal' }]])
    await wrapper.setProps({ uploading: true })
    await wrapper.setProps({ uploading: false, error: 'Upload failed' })
    expect(wrapper.emitted('update:open')).toBeUndefined()
    expect(document.body.textContent).toContain('Upload failed')
    expect(submit()?.disabled).toBe(false)
    await wrapper.setProps({ open: false })
    await wrapper.setProps({ open: true, error: null })
    expect(wrapper.getComponent(FileUpload).props('modelValue')).toEqual([])
    wrapper.unmount()
  })

  it('MediaInspectorSheet hides download and URL copy controls when asset.url is empty', async () => {
    const wrapper = mountInProvider(() =>
      h(MediaInspectorSheet, {
        open: true,
        asset: sampleAssets[1]!,
        folders: ['Legal', 'Marketing'],
      }),
    )
    await wrapper.vm.$nextTick()

    expect(document.body.textContent).toContain('Private Contract')
    expect(document.body.querySelector('a[download]')).toBeNull()
    expect(document.body.querySelector('input[aria-label="Public URL"]')).toBeNull()
    wrapper.unmount()
  })
})
