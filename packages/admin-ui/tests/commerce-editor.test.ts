import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import {
  CouponCode,
  CustomerPicker,
  OrderLabels,
  OrderItems,
  TextEditor,
  type EditorControls,
} from '../src'

describe('reusable commerce controls', () => {
  it('keeps remote results even when a local match would exclude them', async () => {
    const customer = { id: '1', name: 'John', email: 'test@example.com' }
    const wrapper = mount(CustomerPicker, { props: { customers: [customer] } })
    await wrapper.get('input').setValue('johnny')
    expect(wrapper.text()).not.toContain('test@example.com')
    expect(wrapper.emitted('search')).toEqual([['johnny']])
    await wrapper.setProps({ remote: true, loading: true })
    expect(wrapper.get('[role=status]').text()).toContain('Loading')
    await wrapper.setProps({ loading: false })
    expect(wrapper.text()).toContain('test@example.com')
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[customer]])
    wrapper.unmount()
  })
  it('trims labels, rejects duplicates, and removes a label', async () => {
    const wrapper = mount(OrderLabels, { props: { modelValue: ['VIP'] } })
    await wrapper.get('[aria-label="Edit labels"]').trigger('click')
    const input = wrapper.get('input')
    await input.setValue(' VIP ')
    await input.trigger('keyup.enter')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await input.setValue(' Gift ')
    await wrapper.get('[aria-label="Add label"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[['VIP', 'Gift']]])
    await wrapper.get('[aria-label="Remove label VIP"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['Gift']])
    wrapper.unmount()
  })
  it('only submits whole positive quantities and supports a read-only list', async () => {
    const wrapper = mount(OrderItems, {
      props: { items: [{ id: 'a', name: 'Coffee', price: 5, quantity: 2 }], editable: true },
    })
    const input = wrapper.get('input')
    await input.setValue(0)
    await input.setValue(1.5)
    await input.trigger('blur')
    expect(input.element.value).toBe('2')
    await input.setValue(4)
    expect(wrapper.emitted('quantity')).toEqual([['a', 4]])
    await wrapper.setProps({ editable: false })
    expect(wrapper.find('input').exists()).toBe(false)
    expect(wrapper.text()).toContain('10.00')
    wrapper.unmount()
  })
  it('allows the coupon code section to be used by itself', async () => {
    const wrapper = mount(CouponCode, {
      props: { title: 'Test', code: '', codePrefix: 'NEW', priority: 1 },
    })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('update:code')?.[0]?.[0]).toMatch(/^NEW[A-Z0-9]{6}$/)
    expect(wrapper.emitted('update:title')).toBeUndefined()
    wrapper.unmount()
  })
})

describe('editor controls', () => {
  it('round trips safe images and formatting through a custom toolbar and source mode', async () => {
    const wrapper = mount(TextEditor, {
      props: { modelValue: '<p>Hello</p>' },
      slots: {
        toolbar: ({ controls }: { controls: EditorControls }) =>
          h('button', { onClick: controls.toggleHtml }, 'Source'),
      },
    })
    await wrapper.get('button').trigger('click')
    const source = wrapper.get('textarea')
    await source.setValue(
      '<strong>Hello</strong><img src="/photo.png" alt="Photo" onerror="bad"><img src="data:,bad"><a href="javascript:bad">Link</a>',
    )
    const html = wrapper.emitted('update:modelValue')?.[0]?.[0]
    expect(html).toContain('<strong>Hello</strong>')
    expect(html).toContain('src="/photo.png"')
    expect(html).not.toMatch(/onerror|javascript|data:,bad/)
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('[contenteditable]').element.innerHTML).toBe(html)
    wrapper.unmount()
  })
})
