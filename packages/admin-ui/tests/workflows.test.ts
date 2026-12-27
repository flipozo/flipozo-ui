import { mount } from '@vue/test-utils'
import { computed, h, nextTick, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  FlowBuilderView,
  instagramFlowPreset,
  type FlowDefinition,
  type FlowNode,
  type FlowPreset,
} from '../src'
import { connectNodes, appendNode, removeNodes } from '../src/features/workflows/graph'
import { useFlowViewport } from '../src/features/workflows/useFlowViewport'
import { nodeDefaults } from '../src/features/workflows/presets'

function graph(): FlowDefinition {
  return {
    id: 'f',
    name: 'Review',
    active: true,
    nodes: [
      {
        id: 'start',
        kind: 'trigger',
        title: 'Start',
        x: 100,
        y: 20,
        triggerType: 'reel_comment',
        keywords: ['HELLO'],
      },
      { id: 'if', kind: 'condition', title: 'Decision', x: 100, y: 200 },
      { id: 'yes', kind: 'message', title: 'Approved', x: 20, y: 400 },
      { id: 'no', kind: 'message', title: 'Declined', x: 340, y: 400 },
    ],
    edges: [
      { id: 'a', source: 'start', target: 'if' },
      { id: 'b', source: 'if', target: 'yes', branch: 'true', label: 'Approved' },
      { id: 'c', source: 'if', target: 'no', branch: 'false', label: 'Declined' },
    ],
  }
}
describe('Workflow edits', () => {
  it('replaces only the specified output and keeps existing metadata', () => {
    const original = graph()
    const changed = connectNodes(original, 'if', 'true', 'no')
    expect(changed.edges).toHaveLength(3)
    expect(changed.edges).toContainEqual({ ...original.edges[1], target: 'no' })
    expect(changed.edges).toContain(original.edges[2])
    expect(original.edges[1]?.target).toBe('yes')
    expect(connectNodes(changed, 'if', 'true', null).edges).toEqual([
      original.edges[0],
      original.edges[2],
    ])
    expect(connectNodes(original, 'start', 'default', 'yes').edges).toHaveLength(3)
    for (const target of ['missing', 'if', 'start'])
      expect(connectNodes(original, 'if', 'false', target)).toBe(original)
    expect(connectNodes(original, 'missing', 'true', 'yes')).toBe(original)
    expect(connectNodes(original, 'if', 'default', 'yes')).toBe(original)
    expect(connectNodes(original, 'yes', 'false', 'no')).toBe(original)
  })
  it('keeps triggers and removes incoming and outgoing edges with deleted nodes', () => {
    const original = graph()
    const next = removeNodes(original, ['start', 'if'])
    expect(next.nodes.map((node) => node.id)).toEqual(['start', 'yes', 'no'])
    expect(next.edges).toEqual([])
    expect(original.edges).toHaveLength(3)
    expect(removeNodes(original, ['start'])).toBe(original)
  })
  it('adds only to a free branch and leaves legacy workflows intact', () => {
    const flow = graph()
    flow.nodes.push(flow.nodes.splice(1, 1)[0]!)
    const other: FlowNode = { id: 'new', kind: 'delay', title: 'Wait', x: 0, y: 0 }
    expect(appendNode(flow, other).edges).toEqual(flow.edges)
    flow.edges.pop()
    delete flow.edges[1]!.branch
    expect(appendNode(flow, other).edges.at(-1)).toMatchObject({
      source: 'if',
      target: 'new',
      branch: 'false',
    })
    expect(connectNodes(flow, 'if', 'true', 'no').edges).toHaveLength(2)
    expect(appendNode(flow, { ...other, kind: 'trigger' }).edges).toEqual(flow.edges)
  })
})

describe('Workflow viewport', () => {
  it('holds a world point under the cursor through zoom and applies fit and minimap navigation', () => {
    const flow = ref(graph())
    let viewport!: ReturnType<typeof useFlowViewport>
    const view = mount({
      setup() {
        viewport = useFlowViewport(computed(() => flow.value))
        return () => h('div', { ref: viewport.viewportRef })
      },
    })
    const el = viewport.viewportRef.value!
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(120, 80, 900, 600))
    viewport.panX.value = -74
    viewport.panY.value = 53
    const world = viewport.toWorldCoords(457, 246)
    for (const deltaY of [-1, -1, 1, -1]) {
      // happy-dom's WheelEvent omits mouse coordinates.
      const event = new WheelEvent('wheel', { deltaY })
      Object.defineProperties(event, { clientX: { value: 457 }, clientY: { value: 246 } })
      viewport.onWheel(event)
      const point = viewport.toWorldCoords(457, 246)
      expect(point.x).toBeCloseTo(world.x, 9)
      expect(point.y).toBeCloseTo(world.y, 9)
    }
    const map = document.createElement('div')
    vi.spyOn(map, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 100))
    map.addEventListener('pointerdown', viewport.onMinimapClick)
    map.dispatchEvent(new PointerEvent('pointerdown', { clientX: 100, clientY: 50 }))
    const center = viewport.toWorldCoords(570, 380)
    const bounds = viewport.graphBounds.value
    expect(center.x).toBeCloseTo(bounds.minX + bounds.width / 2, 0)
    expect(center.y).toBeCloseTo(bounds.minY + bounds.height / 2, 0)
    flow.value.nodes = Array.from({ length: 60 }, (_, i) => ({
      id: String(i),
      kind: 'action',
      title: 'Step',
      x: i * 160,
      y: i * 190,
    }))
    expect(viewport.visibleNodes.value.length).toBeLessThan(60)
    viewport.fitView()
    expect(viewport.visibleNodes.value).toHaveLength(60)
    viewport.fitView([])
    expect([viewport.panX.value, viewport.panY.value, viewport.zoom.value]).toEqual([0, 0, 100])
    view.unmount()
  })
})

describe('Flow presets', () => {
  const preset: FlowPreset = {
    triggers: [{ value: 'invoice_created', label: 'Invoice created' }],
    actions: [{ value: 'notify_team', label: 'Notify team' }],
    palette: { message: { label: 'Notify buyer' } },
    defaults: {
      trigger: { settings: { queue: 'Sales' } },
      message: { messageText: 'Invoice ready', buttons: [{ id: 'link', label: 'Details' }] },
      action: { actionValue: 'Accounting' },
    },
    fields: {
      trigger: [
        { key: 'queue', label: 'Queue', placeholder: 'Team name', when: 'invoice_created' },
        { key: 'hidden', label: 'Other', when: 'other' },
      ],
    },
  }
  it('creates independent defaults and supports custom trigger and action types', () => {
    const first = nodeDefaults('message', preset)
    first.buttons![0]!.label = 'Changed'
    expect(nodeDefaults('message', preset).buttons![0]?.label).toBe('Details')
    expect(nodeDefaults('action', preset)).toMatchObject({
      actionType: 'notify_team',
      actionValue: 'Accounting',
    })
    expect(nodeDefaults('trigger', instagramFlowPreset)).toMatchObject({
      triggerType: 'reel_comment',
      keywords: ['LINK'],
    })
  })
  it('edits custom fields and saves a custom workflow without Instagram defaults', async () => {
    const model = ref<FlowDefinition>({ ...graph(), nodes: [], edges: [] })
    const save = vi.fn()
    const view = mount({
      setup: () => () =>
        h(FlowBuilderView, {
          modelValue: model.value,
          preset,
          'onUpdate:modelValue': (next: FlowDefinition) => {
            model.value = next
          },
          onSave: save,
        }),
    })
    const add = async (label: string) =>
      view
        .findAll('aside[aria-label="Flow nodes palette"] button')
        .find((button) => button.text().startsWith(label))!
        .trigger('click')
    await add('Trigger')
    expect(model.value.nodes[0]).toMatchObject({
      triggerType: 'invoice_created',
      settings: { queue: 'Sales' },
    })
    expect(view.text()).toContain('Invoice created')
    expect(view.text()).not.toContain('Instagram')
    expect(view.text()).not.toContain('Other')
    await view.get('input[placeholder="Team name"]').setValue('Support')
    expect(model.value.nodes[0]!.settings?.queue).toBe('Support')
    expect(preset.defaults?.trigger?.settings?.queue).toBe('Sales')
    await add('Notify buyer')
    expect(model.value.nodes[1]?.messageText).toBe('Invoice ready')
    await add('Action')
    expect(view.text()).toContain('Notify team')
    await view
      .findAll('button')
      .find((button) => button.text().includes('Save'))!
      .trigger('click')
    expect(save).toHaveBeenCalledWith(model.value)
    view.unmount()
  })
  it('shows existing values outside the active preset and refreshes selection when changing flows', async () => {
    const original = graph()
    const view = mount(FlowBuilderView, { props: { modelValue: original, preset } })
    expect(view.text()).toContain('Reel / Post Comment')
    await view.setProps({
      modelValue: {
        ...original,
        id: 'second',
        nodes: [{ id: 'z', kind: 'action', title: 'Older', actionType: 'legacy_hook', x: 0, y: 0 }],
        edges: [],
      },
    })
    await nextTick()
    expect(view.text()).toContain('legacy_hook')
    expect(view.get('[aria-label="Node properties"]').text()).toContain('Older')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    view.unmount()
  })
})

describe('Flow pointer gestures', () => {
  it('keeps drags tentative, ignores other pointers and cleans up on cancellation or unmount', async () => {
    const update = vi.fn()
    const view = mount(FlowBuilderView, {
      props: { modelValue: graph(), 'onUpdate:modelValue': update },
    })
    const handle = view.get('[data-node-id=yes] [data-flow-drag-handle]')
    const left = () => view.get<HTMLElement>('[data-node-id=yes]').element.style.left
    const pointer = async (type: string, id = 1) => {
      window.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: 80, clientY: 30 }))
      await nextTick()
    }
    await handle.trigger('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 })
    await pointer('pointermove', 2)
    expect(left()).toBe('20px')
    await pointer('pointermove')
    expect(left()).toBe('90px')
    await pointer('pointercancel')
    await pointer('pointermove')
    expect(left()).toBe('20px')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await handle.trigger('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 })
    await pointer('pointermove')
    await pointer('pointerup')
    expect(update).toHaveBeenCalledOnce()
    await handle.trigger('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 })
    view.unmount()
    await pointer('pointermove')
    await pointer('pointerup')
    expect(update).toHaveBeenCalledOnce()
  })
  it('moves a box selection as one edit and discards pending work when the flow changes', async () => {
    const model = graph()
    const view = mount(FlowBuilderView, { props: { modelValue: model } })
    const move = async (type: string, x: number, y: number) => {
      window.dispatchEvent(new PointerEvent(type, { pointerId: 3, clientX: x, clientY: y }))
      await nextTick()
    }
    await view
      .get('[aria-label="Flow canvas"]')
      .trigger('pointerdown', { shiftKey: true, pointerId: 3, clientX: 10, clientY: 370 })
    await move('pointermove', 650, 550)
    await move('pointerup', 650, 550)
    expect(view.text()).toContain('2 selected')
    const handle = view.get('[data-node-id=yes] [data-flow-drag-handle]')
    await handle.trigger('pointerdown', { pointerId: 3, clientX: 10, clientY: 10 })
    await move('pointermove', 46, 46)
    await move('pointerup', 46, 46)
    const next = view.emitted('update:modelValue')![0]![0] as FlowDefinition
    expect(next.nodes.slice(0, 2)).toEqual(model.nodes.slice(0, 2))
    expect(next.nodes.slice(2).map((n) => n.x)).toEqual([54, 378])
    expect(model.nodes[2]!.x).toBe(20)
    await handle.trigger('pointerdown', { pointerId: 3, clientX: 10, clientY: 10 })
    await move('pointermove', 34, 52)
    await view.setProps({ modelValue: { ...model, id: 'different' } })
    await move('pointerup', 34, 52)
    expect(view.emitted('update:modelValue')).toHaveLength(1)
    expect(view.get('[data-node-id=start]').attributes('aria-pressed')).toBe('true')
    view.unmount()
  })
  it('dismisses transient selection and connection UI on focus loss, Escape and cancellation', async () => {
    const view = mount(FlowBuilderView, { props: { modelValue: graph() } })
    const port = view.get('[aria-label="Connect Yes branch"]')
    for (const event of [
      new Event('blur'),
      new KeyboardEvent('keydown', { key: 'Escape' }),
      new PointerEvent('pointercancel', { pointerId: 7 }),
      new PointerEvent('lostpointercapture', { pointerId: 7 }),
    ]) {
      await port.trigger('pointerdown', { pointerId: 7, button: 0 })
      expect(view.find('[data-flow-draft]').exists()).toBe(true)
      window.dispatchEvent(event)
      await nextTick()
      expect(view.find('[data-flow-draft]').exists()).toBe(false)
    }
    await view
      .get('[aria-label="Flow canvas"]')
      .trigger('pointerdown', { shiftKey: true, pointerId: 7, button: 0 })
    expect(view.find('[data-flow-selection]').exists()).toBe(true)
    window.dispatchEvent(new Event('blur'))
    await nextTick()
    expect(view.find('[data-flow-selection]').exists()).toBe(false)
    expect(view.emitted('update:modelValue')).toBeUndefined()
    view.unmount()
  })
})
