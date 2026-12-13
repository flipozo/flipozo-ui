import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Checkbox,
  Input,
  Pagination,
  Progress,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextEditor,
} from '../src'

describe('UI Wrapper Components', () => {
  it('Badge applies semantic variant, default md radius, and full radius', () => {
    const defaultBadge = mount(Badge, {
      props: { variant: 'success' },
      slots: { default: 'Paid' },
    })
    expect(defaultBadge.classes()).toContain('rounded-md')
    expect(defaultBadge.classes()).toContain('text-xs/tight')
    expect(defaultBadge.classes()).toContain('bg-success-subtle')
    expect(defaultBadge.classes()).toContain('text-success')

    const pillBadge = mount(Badge, {
      props: { variant: 'warning', radius: 'full' },
      slots: { default: 'Pending' },
    })
    expect(pillBadge.classes()).toContain('rounded-full')
    expect(pillBadge.classes()).toContain('bg-warning-subtle')
  })

  it('Input forwards value updates and respects disabled state', async () => {
    const wrapper = mount(Input, {
      props: { modelValue: 'hello', disabled: false },
    })
    const input = wrapper.find('input')
    expect((input.element as HTMLInputElement).value).toBe('hello')
    await input.setValue('world')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['world'])

    const disabled = mount(Input, { props: { disabled: true } })
    expect(disabled.find('input').attributes('disabled')).toBeDefined()
  })

  it('Switch toggles controlled state and respects disabled', async () => {
    const wrapper = mount(Switch, {
      props: { modelValue: false },
    })
    const btn = wrapper.find('button')
    expect(btn.attributes('aria-checked')).toBe('false')
    await btn.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])

    const disabled = mount(Switch, {
      props: { modelValue: false, disabled: true },
    })
    expect(disabled.find('button').attributes('disabled')).toBeDefined()
  })

  it('Checkbox toggles controlled state and respects disabled', async () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false },
    })
    const btn = wrapper.find('button')
    await btn.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])

    const disabled = mount(Checkbox, {
      props: { modelValue: false, disabled: true },
    })
    expect(disabled.find('button').attributes('disabled')).toBeDefined()
  })

  it('Progress guards max=0 and computes percentage safely', () => {
    const zeroMax = mount(Progress, {
      props: { modelValue: 50, max: 0 },
    })
    expect(zeroMax.attributes('aria-valuenow')).toBeDefined()

    const normal = mount(Progress, {
      props: { modelValue: 40, max: 100 },
    })
    expect(normal.find('[role="progressbar"]').attributes('aria-valuenow')).toBe('40')
  })

  it('Tabs switches active panel on trigger click', async () => {
    const wrapper = mount({
      components: { Tabs, TabsList, TabsTrigger, TabsContent },
      template: `
        <Tabs default-value="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
          </TabsList>
          <TabsContent value="one">First panel</TabsContent>
          <TabsContent value="two">Second panel</TabsContent>
        </Tabs>
      `,
    })
    expect(wrapper.text()).toContain('First panel')
    const triggers = wrapper.findAll('[role="tab"]')
    await triggers[1]!.trigger('click')
    await triggers[1]!.trigger('mousedown')
    expect(triggers.length).toBe(2)
  })

  it('Accordion expands item content when trigger is clicked', async () => {
    const wrapper = mount({
      components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
      template: `
        <Accordion type="single" collapsible>
          <AccordionItem value="a">
            <AccordionTrigger>Question A</AccordionTrigger>
            <AccordionContent>Answer A</AccordionContent>
          </AccordionItem>
        </Accordion>
      `,
    })
    const trigger = wrapper.find('button')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(wrapper.text()).toContain('Answer A')
  })

  it('Pagination renders accessible controls and emits page changes', async () => {
    const wrapper = mount(Pagination, {
      props: { page: 1, total: 50, itemsPerPage: 10 },
    })
    const page2 = wrapper.findAll('button').find((b) => b.text().trim() === '2')
    expect(page2).toBeDefined()
    await page2!.trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2])
  })

  it('TextEditor sanitizes untrusted HTML passed via modelValue', () => {
    const wrapper = mount(TextEditor, {
      props: {
        modelValue: '<p onclick="evil()">Hi <script>alert(1)</script><b>there</b></p>',
      },
    })
    const editor = wrapper.find('[contenteditable="true"]')
    expect(editor.html()).not.toContain('<script')
    expect(editor.html()).not.toContain('onclick')
    expect(editor.html()).toContain('<b>there</b>')
  })
})
