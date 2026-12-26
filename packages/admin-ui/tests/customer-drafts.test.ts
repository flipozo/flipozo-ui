import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ChatInboxView, OrderDetailsView, type OrderDetailsData } from '../src'
import OrderPayment from '../src/features/commerce/OrderPayment.vue'

const order: OrderDetailsData = {
  id: 'first',
  orderNumber: '123',
  createdAt: '2026-01-01',
  status: 'Pending',
  subtotal: 100,
  shipping: 0,
  total: 100,
  items: [],
  customer: { name: 'Customer', email: 'c@example.test' },
}

describe('Customer drafts', () => {
  it('restores only the selected conversation and sends the original ID with the file', async () => {
    const inbox = mount(ChatInboxView, {
      props: {
        conversations: [0, '0'].map((id) => ({
          id,
          name: 'Customer ' + typeof id,
          lastMessage: 'Hi',
        })),
        messages: [],
        activeConversationId: 0,
      },
    })
    const file = new File(['a'], 'private.txt')
    await inbox.get('textarea').setValue('  for numeric ID  ')
    const input = inbox.get('input[type=file]')
    Object.defineProperty(input.element, 'files', { value: [file] })
    await input.trigger('change')
    await inbox.setProps({ activeConversationId: '0' })
    expect(inbox.get('textarea').element.value).toBe('')
    expect(inbox.text()).not.toContain(file.name)
    await inbox.get('textarea').setValue('for string ID')
    await inbox.setProps({ activeConversationId: null })
    await inbox.setProps({ activeConversationId: 0 })
    expect(inbox.get('textarea').element.value).toBe('  for numeric ID  ')
    expect(inbox.text()).toContain(file.name)
    await inbox.get('textarea').trigger('keydown', { key: 'Enter' })
    expect(inbox.emitted('send')).toEqual([
      [{ conversationId: 0, text: 'for numeric ID', attachments: [file] }],
    ])
    expect(inbox.text()).not.toContain(file.name)
    await inbox.setProps({ activeConversationId: '0' })
    expect(inbox.get('textarea').element.value).toBe('for string ID')
    await inbox.setProps({ activeConversationId: 0 })
    expect(inbox.get('textarea').element.value).toBe('')
    inbox.unmount()
  })
  it('resets the notes editor on order changes even with identical empty notes', async () => {
    const view = mount(OrderDetailsView, { props: { order } })
    await view.get('[aria-label="Edit notes"]').trigger('click')
    await view.get('textarea').setValue('Private note')
    await view.setProps({ order: { ...order, notes: 'Older server note' } })
    expect(view.get('textarea').element.value).toBe('Private note')
    await view.setProps({ order })
    await view.setProps({ order: { ...order, id: 'second' } })
    expect(view.find('[aria-label="Save notes"]').exists()).toBe(false)
    expect(view.text()).not.toContain('Private note')
    await view.get('[aria-label="Edit notes"]').trigger('click')
    expect(view.get('textarea').element.value).toBe('')
    await view.get('textarea').setValue('Second note')
    await view.get('[aria-label="Save notes"]').trigger('click')
    expect(view.emitted('update:notes')).toEqual([['Second note', 'second']])
    view.unmount()
  })
})

describe('Payment summary', () => {
  it.each([
    [undefined, 'Unknown', null],
    [Number.NaN, 'Unknown', null],
    [-1, 'Unknown', null],
    [0, 'Unpaid', '$0.00'],
    [40, 'Partially paid', '$40.00'],
    [100, 'Paid', '$100.00'],
    [125, 'Paid', '$125.00'],
  ] as const)('uses the reported amount %s', (totalPaid, status, amount) => {
    const view = mount(OrderPayment, { props: { order: { ...order, totalPaid }, currency: 'USD' } })
    expect(view.text()).toContain(status)
    if (amount) expect(view.text()).toContain('Total Paid' + amount)
    else expect(view.text()).not.toContain('Total Paid')
    view.unmount()
  })
  it('keeps a supplied status without making up a payment amount', () => {
    const view = mount(OrderDetailsView, {
      props: { order: { ...order, paymentStatus: 'Refunded' } },
    })
    expect(view.text()).toContain('Refunded')
    expect(view.text()).not.toContain('Total Paid')
    view.unmount()
  })
})
