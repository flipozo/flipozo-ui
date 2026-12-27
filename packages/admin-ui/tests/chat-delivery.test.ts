import { flushPromises, mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { ChatInboxView, MessageComposer, type ChatSendPayload } from '../src'

const inbox = {
  conversations: [1, 2].map((id) => ({ id, name: 'Customer ' + id, lastMessage: 'Hi' })),
  messages: [],
  activeConversationId: 1,
}
describe('Acknowledged delivery', () => {
  it('keeps failure and attachments in the original thread while the reader types a new draft', async () => {
    let reject!: () => void
    let resolve!: () => void
    const sendMessage = vi
      .fn<(message: ChatSendPayload) => Promise<void>>()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_, fail) => {
            reject = () => fail(new Error('offline'))
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<void>((done) => {
            resolve = done
          }),
      )
    const view = mount(ChatInboxView, { props: { ...inbox, sendMessage } })
    const input = () => view.get('textarea')
    await input().setValue('First draft')
    const file = new File(['test'], 'invoice.txt')
    const picker = view.get('input[type=file]')
    Object.defineProperty(picker.element, 'files', { value: [file] })
    await picker.trigger('change')
    await input().trigger('keydown', { key: 'Enter' })
    expect(view.emitted('send')).toBeUndefined()
    const payload = { conversationId: 1, text: 'First draft', attachments: [file] }
    expect(sendMessage).toHaveBeenCalledWith(payload)
    await input().setValue('Another draft')
    await input().trigger('keydown', { key: 'Enter' })
    expect(sendMessage).toHaveBeenCalledOnce()
    await view.setProps({ activeConversationId: 2 })
    await input().setValue('For two')
    reject()
    await flushPromises()
    expect(view.text()).not.toContain('Retry send')
    expect(input().element.value).toBe('For two')
    await view.setProps({ activeConversationId: 1 })
    expect(view.text()).toContain('invoice.txt')
    expect(view.text()).toContain('First draft')
    await view
      .findAll('button')
      .find((button) => button.text() === 'Retry send')!
      .trigger('click')
    expect(sendMessage).toHaveBeenNthCalledWith(2, payload)
    expect(sendMessage.mock.calls[1]![0].attachments[0]).toBe(file)
    await input().setValue('Latest draft')
    resolve()
    await flushPromises()
    expect(view.text()).not.toContain('Retry send')
    expect(input().element.value).toBe('Latest draft')
    view.unmount()
  })
  it('allows a standalone composer to discard an unsuccessful send without losing new text', async () => {
    const sendMessage = vi.fn().mockRejectedValue(new Error('offline'))
    const view = mount(MessageComposer, { props: { sendMessage } })
    await view.get('textarea').setValue('Initial')
    await view.get('textarea').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    await view.get('textarea').setValue('Next')
    await view
      .findAll('button')
      .find((button) => button.text() === 'Discard failed message')!
      .trigger('click')
    expect(view.get('textarea').element.value).toBe('Next')
    expect(view.find('[role=alert]').exists()).toBe(false)
    view.unmount()
  })
})
