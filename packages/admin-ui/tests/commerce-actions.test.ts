import { mount, flushPromises } from '@vue/test-utils'
import { reactive, nextTick } from 'vue'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { CouponFormView, OrderDetailsView, FileUpload, type UploadedFileItem } from '../src'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Coupon drafts', () => {
  it('keeps edits on equivalent and in-place refreshes, resets on discard or a different coupon', async () => {
    const initialValue = { id: 0, title: 'Winter', code: 'SAVE', priority: 1 }
    const view = mount(CouponFormView, { props: { initialValue } })
    const title = () => view.get<HTMLInputElement>('[placeholder="Enter title"]')
    await title().setValue('Local')
    const refreshed = reactive({ ...initialValue })
    await view.setProps({ initialValue: refreshed })
    expect(title().element.value).toBe('Local')
    refreshed.title = 'Remote'
    refreshed.priority = 9
    await nextTick()
    await view.get('form').trigger('submit')
    expect(view.emitted('submit')?.[0]?.[0]).toMatchObject({ title: 'Local', priority: 9 })
    view.vm.reset()
    await nextTick()
    expect(title().element.value).toBe('Remote')
    await title().setValue('Another edit')
    await view.setProps({ initialValue: { ...refreshed, id: 1 } })
    expect(title().element.value).toBe('Remote')
    await title().setValue('More')
    await view.setProps({ couponId: 'account-2' })
    expect(title().element.value).toBe('Remote')
    view.unmount()
  })
})

describe('Commerce copy actions', () => {
  it('offers manual selection on missing clipboard and emits the successful code only', async () => {
    vi.stubGlobal('navigator', {})
    const view = mount(CouponFormView, { props: { initialValue: { title: 'New', code: 'NEW' } } })
    const copy = () => view.get('[aria-label="Copy coupon code"]').trigger('click')
    await copy()
    expect(view.emitted('copyCode')).toBeUndefined()
    expect(view.get<HTMLInputElement>('input[readonly]').element.value).toBe('NEW')
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    await copy()
    await flushPromises()
    expect(view.emitted('copyCode')).toEqual([['NEW']])
    expect(view.emitted('submit')).toBeUndefined()
    view.unmount()
  })
  it('offers manual copying on denied writes and retains both order copy labels', async () => {
    const writeText = vi
      .fn()
      .mockRejectedValueOnce(new Error('denied'))
      .mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const view = mount(OrderDetailsView, {
      props: {
        order: {
          id: 'order',
          orderNumber: '12',
          status: 'Active',
          createdAt: '2026-01-01',
          subtotal: 10,
          total: 10,
          shipping: 0,
          items: [],
          customer: { name: 'Buyer', email: 'test@example.test' },
          licenses: [
            { id: 'one', product: 'Item', status: 'Active', key: 'KEY', activations: '1' },
          ],
        },
      },
    })
    const copy = async (label: string) => {
      await view.get('[aria-label="Copy ' + label + '"]').trigger('click')
      await flushPromises()
    }
    await copy('license key')
    expect(view.emitted('copy')).toBeUndefined()
    expect(view.get<HTMLInputElement>('input[readonly]').element.value).toBe('KEY')
    await copy('license key')
    await copy('email')
    expect(view.emitted('copy')).toEqual([
      ['KEY', 'License key copied'],
      ['test@example.test', 'Email copied'],
    ])
    view.unmount()
  })
})

describe('FileUpload preview ownership', () => {
  it('releases only owned URLs on replacement, parent clearing and unmount', async () => {
    const file = new File(['test'], 'image.png', { type: 'image/png' })
    const create = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValueOnce('blob:first')
      .mockReturnValueOnce('blob:second')
      .mockReturnValueOnce('blob:last')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const update = (items: UploadedFileItem[]) => {
      void view.setProps({ modelValue: items })
    }
    const view = mount(FileUpload, {
      props: {
        modelValue: [{ id: 'external', file, previewUrl: 'blob:external' }],
        'onUpdate:modelValue': update,
      },
    })
    const input = view.get('input[type=file]')
    Object.defineProperty(input.element, 'files', { value: [file] })
    await input.trigger('change')
    await nextTick()
    expect(revoke).not.toHaveBeenCalled()
    await input.trigger('change')
    await nextTick()
    expect(revoke.mock.calls).toEqual([['blob:first']])
    await view.setProps({ modelValue: [] })
    expect(revoke.mock.calls).toEqual([['blob:first'], ['blob:second']])
    await input.trigger('change')
    view.unmount()
    expect(create).toHaveBeenCalledTimes(3)
    expect(revoke.mock.calls).toEqual([['blob:first'], ['blob:second'], ['blob:last']])
  })
  it('cleans up an ignored file selection', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:ignored')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const view = mount(FileUpload)
    const input = view.get('input[type=file]')
    Object.defineProperty(input.element, 'files', {
      value: [new File(['test'], 'a.png', { type: 'image/png' })],
    })
    await input.trigger('change')
    await nextTick()
    expect(revoke).toHaveBeenCalledWith('blob:ignored')
    view.unmount()
    expect(revoke).toHaveBeenCalledOnce()
  })
})
