import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { h, ref } from 'vue'
import { CopyButton, MediaCard, PublishingCard } from '../src'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
function selectFile(input: HTMLInputElement) {
  const file = new File(['test'], 'image.png', { type: 'image/png' })
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  input.dispatchEvent(new Event('change', { bubbles: true }))
  return file
}
describe('media ownership', () => {
  it('revokes owned previews on removal, server replacement and unmount', async () => {
    const urls = ref<string[]>(['blob:external'])
    const create = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValueOnce('blob:1')
      .mockReturnValueOnce('blob:2')
      .mockReturnValueOnce('blob:3')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const w = mount({
      setup: () => () =>
        h(MediaCard, {
          multiple: true,
          modelValue: urls.value,
          'onUpdate:modelValue': (next: string[]) => (urls.value = next),
        }),
    })
    const input = w.get('input').element
    selectFile(input)
    await flushPromises()
    expect(urls.value).toEqual(['blob:external', 'blob:1'])
    expect(revoke).not.toHaveBeenCalled()
    await w.findAll('button[aria-label="Remove media"]')[1]!.trigger('click')
    expect(revoke).toHaveBeenCalledWith('blob:1')
    selectFile(input)
    await flushPromises()
    urls.value = ['/saved.png']
    await flushPromises()
    expect(revoke).toHaveBeenCalledWith('blob:2')
    selectFile(input)
    await flushPromises()
    w.unmount()
    expect(create).toHaveBeenCalledTimes(3)
    expect(revoke.mock.calls.flat()).toEqual(['blob:1', 'blob:2', 'blob:3'])
  })
  it('leaves the persistent model untouched on managed upload failure, retry and removal', async () => {
    const create = vi.spyOn(URL, 'createObjectURL')
    const w = mount(MediaCard, { props: { managed: true, modelValue: [] } })
    const input = w.get('input').element
    const file = selectFile(input)
    expect(w.emitted('select')).toEqual([[[file]]])
    expect(w.find('img').exists()).toBe(false)
    selectFile(input)
    await w.setProps({ modelValue: ['/stored.png'] })
    expect(w.get('img').attributes('src')).toBe('/stored.png')
    await w.get('[aria-label="Remove media"]').trigger('click')
    expect(w.emitted('remove')).toEqual([[0]])
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(create).not.toHaveBeenCalled()
    w.unmount()
  })
})
describe('copy feedback', () => {
  it('never reports success without a clipboard', async () => {
    vi.stubGlobal('navigator', {})
    const w = mount(CopyButton, { props: { value: 'example', manualFallback: true } })
    await w.get('button').trigger('click')
    expect(w.emitted('copy')).toBeUndefined()
    expect(w.emitted('error')).toHaveLength(1)
    expect(w.get('input').element.value).toBe('example')
    expect(w.text()).toContain('Copy failed')
    w.unmount()
  })
  it('only emits a permalink after a successful write and supports manual copying on rejection', async () => {
    let done!: () => void
    const pending = new Promise<void>((resolve) => {
      done = resolve
    })
    const writeText = vi
      .fn()
      .mockRejectedValueOnce(new Error('denied'))
      .mockReturnValueOnce(pending)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const w = mount(PublishingCard, {
      props: { status: 'draft', slug: 'post', baseUrl: 'https://example.test/' },
      global: {
        stubs: { Popover: true, PopoverContent: true, PopoverTrigger: true },
        renderStubDefaultSlot: true,
      },
    })
    const button = w.get('[aria-label="Copy permalink"]')
    await button.trigger('click')
    await flushPromises()
    expect(w.emitted('copy-error')).toHaveLength(1)
    expect(w.emitted('copy-url')).toBeUndefined()
    expect(w.get('input[readonly]').element).toHaveProperty('value', 'https://example.test/post')
    await button.trigger('click')
    expect(w.emitted('copy-url')).toBeUndefined()
    done()
    await flushPromises()
    expect(w.emitted('copy-url')).toEqual([['https://example.test/post']])
    w.unmount()
  })
})
