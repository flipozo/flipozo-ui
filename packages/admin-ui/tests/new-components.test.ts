import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import {
  AdminUiProvider,
  Alert,
  BarChart,
  ChatInboxView,
  Combobox,
  ConditionBuilder,
  Container,
  ConversationList,
  CopyButton,
  FileUpload,
  FlowBuilderView,
  FunnelChart,
  Grid,
  LineChart,
  InstallerRequirementsList,
  InstallerShell,
  InstallerSummaryCard,
  InstallerTaskList,
  MediaLibraryView,
  MessageBubble,
  MessageComposer,
  SparklineChart,
  Stack,
  Textarea,
  VariablePicker,
  ZoomControls,
  autoLayoutFlow,
  bezierPath,
  snapValue,
  type UploadedFileItem,
} from '../src'

describe('Audit enhancements & new components', () => {
  it('LineChart and BarChart expose sr-only data tables outside role="img"', () => {
    const data = [
      { label: 'Jan', value: 120 },
      { label: 'Feb', value: 240 },
      { label: 'Mar', value: 360 },
    ]

    const line = mount(LineChart, { props: { title: 'Revenue', data } })
    const lineTable = line.find('table.sr-only')
    expect(lineTable.exists()).toBe(true)
    expect(lineTable.element.closest('[role="img"]')).toBeNull()
    expect(lineTable.text()).toContain('Jan')
    expect(lineTable.text()).toContain('120')
    expect(lineTable.text()).toContain('Feb')
    expect(lineTable.text()).toContain('240')
    expect(lineTable.text()).toContain('Mar')
    expect(lineTable.text()).toContain('360')

    const bar = mount(BarChart, { props: { title: 'Signups', data } })
    const barTable = bar.find('table.sr-only')
    expect(barTable.exists()).toBe(true)
    expect(barTable.element.closest('[role="img"]')).toBeNull()
  })

  it('Alert renders status/alert roles, icon, text, and keyboard-accessible dismiss', async () => {
    const warning = mount(Alert, {
      props: { variant: 'warning', title: 'Quota low', dismissible: true },
    })
    expect(warning.attributes('role')).toBe('status')
    expect(warning.text()).toContain('Quota low')
    expect(warning.find('svg').exists()).toBe(true)

    const dismissBtn = warning.find('button[aria-label="Dismiss"]')
    expect(dismissBtn.exists()).toBe(true)
    await dismissBtn.trigger('click')
    expect(warning.emitted('dismiss')).toHaveLength(1)
    expect(warning.find('[role="status"]').exists()).toBe(false)

    const destructive = mount(Alert, {
      props: { variant: 'destructive', title: 'Sync failed' },
    })
    expect(destructive.attributes('role')).toBe('alert')
  })

  it('Combobox supports multiple selection via keyboard and Backspace chip removal', async () => {
    const wrapper = mount(Combobox, {
      props: {
        multiple: true,
        modelValue: [],
        options: [
          { value: 'opt1', label: 'Option 1' },
          { value: 'opt2', label: 'Option 2' },
          { value: 'opt3', label: 'Option 3' },
        ],
      },
      attachTo: document.body,
    })

    const input = wrapper.find('input')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })

    const firstEmit = wrapper.emitted('update:modelValue')?.[0]?.[0] as string[] | undefined
    expect(firstEmit).toEqual(['opt1'])

    await wrapper.setProps({ modelValue: ['opt1'] })
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })

    const secondEmit = wrapper.emitted('update:modelValue')?.[1]?.[0] as string[] | undefined
    expect(secondEmit).toEqual(['opt1', 'opt2'])

    await wrapper.setProps({ modelValue: ['opt1', 'opt2'] })
    await input.trigger('keydown', { key: 'Backspace' })

    const afterBackspace = wrapper.emitted('update:modelValue')?.[2]?.[0] as string[] | undefined
    expect(afterBackspace).toEqual(['opt1'])

    wrapper.unmount()
  })

  it('FileUpload emits retry for error items and renders image thumbnail previews', async () => {
    const file = new File(['hello'], 'photo.png', { type: 'image/png' })
    const items: UploadedFileItem[] = [
      {
        id: 'file-1',
        file,
        status: 'error',
        previewUrl: 'blob:mock-preview',
      },
    ]

    const wrapper = mount(FileUpload, {
      props: { modelValue: items },
    })

    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('blob:mock-preview')

    const retryBtn = wrapper.find('button[aria-label="Retry photo.png"]')
    expect(retryBtn.exists()).toBe(true)
    await retryBtn.trigger('click')
    expect(wrapper.emitted('retry')?.[0]).toEqual(['file-1'])
  })

  it('CopyButton, Textarea counter, layout primitives, charts, communication, and workflow components render cleanly', async () => {
    const copy = mount(CopyButton, { props: { value: 'abc-123', label: 'Copy' } })
    await copy.find('button').trigger('click')
    expect(copy.emitted('copy')?.[0]).toEqual(['abc-123'])

    const ta = mount(Textarea, { props: { modelValue: 'hello', maxlength: 20, showCount: true } })
    expect(ta.text()).toContain('5 / 20')

    const container = mount(Container, { props: { size: 'md' }, slots: { default: 'Box' } })
    expect(container.classes()).toContain('max-w-4xl')

    const grid = mount(Grid, { props: { cols: 2 }, slots: { default: 'Cell' } })
    expect(grid.classes()).toContain('sm:grid-cols-2')

    const stack = mount(Stack, { props: { direction: 'horizontal' }, slots: { default: 'Row' } })
    expect(stack.classes()).toContain('flex-row')

    const funnel = mount(FunnelChart, {
      props: {
        title: 'Funnel',
        data: [
          { label: 'Visits', value: 1000 },
          { label: 'Signups', value: 250 },
        ],
      },
    })
    expect(funnel.text()).toContain('Visits')
    expect(funnel.text()).toContain('25%')

    const spark = mount(SparklineChart, { props: { data: [10, 20, 15], label: 'Weekly' } })
    expect(spark.find('.sr-only').text()).toContain('Weekly: 10, 20, 15')

    const conv = mount(ConversationList, {
      props: {
        items: [{ id: 'c1', name: 'Alice', lastMessage: 'Hi', timestamp: '10:00', unreadCount: 2 }],
      },
    })
    await conv.find('li button').trigger('click')
    expect(conv.emitted('update:modelValue')?.[0]).toEqual(['c1'])

    const bubble = mount(MessageBubble, {
      props: {
        sender: 'Alice',
        content: 'Hello',
        timestamp: '10:01',
        direction: 'outgoing',
        status: 'read',
      },
    })
    expect(bubble.find('[aria-label="Read"]').exists()).toBe(true)

    const composer = mount(MessageComposer)
    await composer.find('textarea').setValue('Ship it')
    await composer.find('textarea').trigger('keydown', { key: 'Enter' })
    expect(composer.emitted('send')?.[0]?.[0]).toMatchObject({ text: 'Ship it' })

    const inbox = mount(ChatInboxView, {
      props: {
        conversations: [
          {
            id: 'c1',
            name: 'Northwind',
            handle: '@northwind',
            lastMessage: 'Hello',
            lastMessageAt: '10:00',
            unreadCount: 1,
            channel: 'Instagram',
            isAutomated: true,
          },
        ],
        messages: [
          {
            id: 'm1',
            direction: 'in',
            text: '<script>alert(1)</script>',
            createdAt: '10:00',
            context: { label: 'Commented LINK on your Reel', snippet: 'Launch Reel' },
          },
          {
            id: 'm2',
            direction: 'out',
            text: 'Auto reply',
            createdAt: '10:01',
            status: 'failed',
            isAutomated: true,
          },
        ],
        activeConversationId: 'c1',
        hasMoreMessages: true,
        composerDisabledReason: '24-hour window expired',
      },
      slots: {
        'contact-panel': ({ conversation }: { conversation: { name: string } }) =>
          h('div', { 'data-testid': 'contact-pane' }, conversation.name),
      },
    })

    // Plain-text XSS safety & context snippet & Automated badge
    expect(inbox.text()).toContain('<script>alert(1)</script>')
    expect(inbox.element.querySelector('script')).toBeNull()
    expect(inbox.text()).toContain('Commented LINK on your Reel')
    expect(inbox.text()).toContain('Automated')
    expect(inbox.text()).toContain('24-hour window expired')
    expect(inbox.find('[data-testid="contact-pane"]').text()).toBe('Northwind')

    // Load more, retry, and markRead emits
    await inbox
      .findAll('button')
      .find((b) => b.text().includes('Load older messages'))!
      .trigger('click')
    expect(inbox.emitted('loadMore')).toHaveLength(1)

    await inbox
      .findAll('button')
      .find((b) => b.text().includes('Retry'))!
      .trigger('click')
    expect(inbox.emitted('retry')?.[0]).toEqual(['m2'])

    await inbox.find('li button').trigger('click')
    expect(inbox.emitted('select')?.[0]).toEqual(['c1'])
    expect(inbox.emitted('markRead')?.[0]).toEqual(['c1'])
    inbox.unmount()

    const cond = mount(ConditionBuilder, {
      props: {
        modelValue: { logic: 'and', rules: [] },
        fields: [{ value: 'status', label: 'Status' }],
      },
    })
    await cond
      .findAll('button')
      .find((b) => b.text().includes('Add Rule'))!
      .trigger('click')
    expect(cond.emitted('update:modelValue')?.[0]?.[0]).toMatchObject({
      logic: 'and',
      rules: [{ field: 'status', operator: 'equals', value: '' }],
    })

    const varPicker = mount(VariablePicker, {
      props: { variables: [{ key: 'user.name', label: 'User Name' }] },
    })
    expect(varPicker.text()).toContain('Insert variable')

    const zoom = mount(ZoomControls, { props: { modelValue: 100 } })
    await zoom.find('button[aria-label="Zoom in"]').trigger('click')
    expect(zoom.emitted('update:modelValue')?.[0]).toEqual([110])

    const flowWrapper = mount(FlowBuilderView, {
      props: {
        modelValue: {
          id: 'f1',
          name: 'IG Reel Auto DM',
          active: true,
          nodes: [
            {
              id: 't1',
              kind: 'trigger',
              title: 'Reel Comment',
              x: 40,
              y: 40,
              triggerType: 'reel_comment',
              keywords: ['LINK'],
            },
          ],
          edges: [],
        },
      },
    })
    expect(flowWrapper.text()).toContain('Reel Comment')
    expect(flowWrapper.text()).toContain('LINK')

    await flowWrapper
      .findAll('button')
      .find((b) => b.text().includes('Send DM'))!
      .trigger('click')
    const updatedFlow = flowWrapper.emitted('update:modelValue')?.[0]?.[0] as {
      nodes: Array<{ kind: string }>
      edges: unknown[]
    }
    expect(updatedFlow.nodes).toHaveLength(2)
    expect(updatedFlow.nodes[1]?.kind).toBe('message')
    expect(updatedFlow.edges).toHaveLength(1)

    await flowWrapper
      .findAll('button')
      .find((b) => b.text().includes('Save'))!
      .trigger('click')
    expect(flowWrapper.emitted('save')).toHaveLength(1)

    // Auto-layout, Bézier curve, snap-to-grid, and 60-node virtualization
    expect(snapValue(29, 18, true)).toBe(36)
    const curve = bezierPath(100, 100, 200, 300)
    expect(curve.d).toContain('M 100 100 C')

    const largeNodes = Array.from({ length: 60 }, (_, idx) => ({
      id: `n-${idx}`,
      kind: idx === 0 ? ('trigger' as const) : ('message' as const),
      title: `Node ${idx}`,
      x: idx * 400,
      y: idx * 300,
    }))
    const largeEdges = Array.from({ length: 59 }, (_, idx) => ({
      id: `e-${idx}`,
      source: `n-${Math.floor(idx / 2)}`,
      target: `n-${idx + 1}`,
    }))
    const laidOut = autoLayoutFlow(largeNodes, largeEdges)
    expect(laidOut[0]!.y).toBeLessThan(laidOut[1]!.y)

    const largeFlow = mount(FlowBuilderView, {
      props: {
        modelValue: {
          id: 'large',
          name: 'Large Flow',
          active: true,
          nodes: largeNodes,
          edges: largeEdges,
        },
      },
    })
    // Virtualization culls off-screen nodes (fewer than 60 DOM node cards rendered)
    expect(largeFlow.findAll('[data-node-id]').length).toBeLessThan(60)
    expect(largeFlow.find('[aria-label="Flow minimap"]').exists()).toBe(true)
    largeFlow.unmount()

    flowWrapper.unmount()

    vi.restoreAllMocks()
  })

  it('MediaLibraryView filters by kind, switches views, and creates folder categories', async () => {
    const wrapper = mount(AdminUiProvider, {
      props: {
        config: { appName: 'Test', storageKey: 'test-media', navigation: [] },
      },
      slots: {
        default: () =>
          h(MediaLibraryView, {
            modelValue: [
              {
                id: 'm1',
                name: 'banner.png',
                title: 'Hero Banner',
                kind: 'image',
                mime: 'image/png',
                size: 1024,
                folder: 'Marketing',
                alt: '',
                caption: '',
                url: 'https://example.com/banner.png',
                uploadedAt: '2026-12-15',
              },
              {
                id: 'm2',
                name: 'guide.pdf',
                title: 'Brand Guide',
                kind: 'document',
                mime: 'application/pdf',
                size: 2048,
                folder: 'Brand',
                alt: '',
                caption: '',
                url: 'https://example.com/guide.pdf',
                uploadedAt: '2026-12-14',
              },
            ],
            folders: ['Brand', 'Marketing'],
          }),
      },
    })

    expect(wrapper.text()).toContain('Hero Banner')
    expect(wrapper.text()).toContain('Brand Guide')

    // Filter to Images only
    await wrapper
      .findAll('[aria-label="Filter by media type"] button')
      .find((t) => t.text().includes('Images'))!
      .trigger('click')
    expect(wrapper.text()).toContain('Hero Banner')
    expect(wrapper.text()).not.toContain('Brand Guide')

    // Switch to List view
    await wrapper.find('button[aria-label="List view"]').trigger('click')
    expect(wrapper.find('button[aria-label="Copy asset URL for banner.png"]').exists()).toBe(true)

    wrapper.unmount()
  })

  it('MediaLibraryView renders real image previews with error fallback, upload hook, download, and asset-actions slot', async () => {
    const onUpload = vi.fn()
    const wrapper = mount(AdminUiProvider, {
      props: {
        config: { appName: 'Test', storageKey: 'test-media-real', navigation: [] },
      },
      slots: {
        default: () =>
          h(
            MediaLibraryView,
            {
              modelValue: [
                {
                  id: 'm1',
                  name: 'logo.svg',
                  title: 'Brand Logo',
                  kind: 'image',
                  mime: 'image/svg+xml',
                  size: 1024,
                  folder: 'Brand',
                  alt: 'Company logo',
                  caption: '',
                  url: 'https://example.com/logo.svg',
                  uploadedAt: '2026-12-18',
                },
                {
                  id: 'm2',
                  name: 'guide.pdf',
                  title: 'Brand Guide',
                  kind: 'document',
                  mime: 'application/pdf',
                  size: 2048,
                  folder: 'Brand',
                  alt: '',
                  caption: '',
                  url: 'https://example.com/guide.pdf',
                  uploadedAt: '2026-12-14',
                },
              ],
              folders: ['Brand'],
              uploading: false,
              onUpload,
            },
            {
              'asset-actions': ({ asset }: { asset: { id: string; name: string } }) =>
                h(
                  'button',
                  { type: 'button', 'data-testid': 'set-logo-btn' },
                  `Set ${asset.name} as Logo`,
                ),
            },
          ),
      },
    })

    // Grid view renders real <img> for image asset and not for document
    const gridImg = wrapper.find('img[src="https://example.com/logo.svg"]')
    expect(gridImg.exists()).toBe(true)
    expect(gridImg.attributes('alt')).toBe('Company logo')

    // List view also renders real <img>
    await wrapper.find('button[aria-label="List view"]').trigger('click')
    expect(wrapper.find('img[src="https://example.com/logo.svg"]').exists()).toBe(true)

    // Switch back to Grid and open Asset Detail sheet
    await wrapper.find('button[aria-label="Grid view"]').trigger('click')
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Brand Logo'))!
      .trigger('click')

    // Detail sheet renders Download link + custom #asset-actions slot
    const downloadLink = document.body.querySelector('a[download="logo.svg"]')
    expect(downloadLink?.getAttribute('href')).toBe('https://example.com/logo.svg')
    const customBtn = document.body.querySelector('[data-testid="set-logo-btn"]')
    expect(customBtn?.textContent).toContain('Set logo.svg as Logo')

    // Triggering image @error falls back to Lucide icon (removes <img>)
    const activeGridImg = wrapper.find('img[src="https://example.com/logo.svg"]')
    await activeGridImg.trigger('error')
    expect(wrapper.find('img[src="https://example.com/logo.svg"]').exists()).toBe(false)

    // Upload Files modal emits `upload` with File[]
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Upload Files'))!
      .trigger('click')
    const fileInput = document.body.querySelector('input[type="file"]') as HTMLInputElement
    const testFile = new File(['hello'], 'new-logo.png', { type: 'image/png' })
    Object.defineProperty(fileInput, 'files', { value: [testFile], configurable: true })
    fileInput.dispatchEvent(new Event('change'))
    await wrapper.vm.$nextTick()

    const uploadConfirm = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Upload (1)'),
    ) as HTMLButtonElement
    uploadConfirm.click()
    await wrapper.vm.$nextTick()
    expect(onUpload).toHaveBeenCalledWith([testFile], 'Brand')

    wrapper.unmount()
  })

  it('Installer primitives compose cleanly with failed states and guarded step jumping', async () => {
    const onStepChange = vi.fn()
    const onRecheck = vi.fn()
    const wrapper = mount(AdminUiProvider, {
      props: {
        config: { appName: 'Test', storageKey: 'test-installer', navigation: [] },
      },
      slots: {
        default: () =>
          h(
            InstallerShell,
            {
              title: 'Setup',
              steps: [
                { id: 1, title: 'Checks', description: 'Verify environment' },
                { id: 2, title: 'Database', description: 'Connect DB' },
                { id: 3, title: 'Install', description: 'Run tasks' },
              ],
              currentStep: 2,
              progress: 60,
              'onUpdate:currentStep': onStepChange,
            },
            {
              default: () => [
                h(InstallerRequirementsList, {
                  items: [
                    { id: 'r1', label: 'Node.js', detail: 'v22', status: 'passed' },
                    { id: 'r2', label: 'Queue', detail: 'Optional', status: 'warning' },
                    {
                      id: 'r3',
                      label: 'Writable .env',
                      detail: 'Permission denied',
                      status: 'failed',
                    },
                  ],
                  onRecheck,
                }),
                h(InstallerTaskList, {
                  progress: 50,
                  error: 'Migration failed',
                  tasks: [
                    { id: 't1', label: 'Write config', status: 'completed', duration: '0.2s' },
                    {
                      id: 't2',
                      label: 'Migrate schema',
                      status: 'failed',
                      duration: '1.1s',
                      error: 'Connection refused',
                    },
                    { id: 't3', label: 'Warm cache', status: 'pending' },
                  ],
                }),
              ],
              summary: () =>
                h(InstallerSummaryCard, { title: 'Summary', description: 'Current config' }, () =>
                  h('p', 'Custom summary slot'),
                ),
            },
          ),
      },
    })

    expect(wrapper.text()).toContain('60% Complete')
    expect(wrapper.text()).toContain('Passed')
    expect(wrapper.text()).toContain('Warning')
    expect(wrapper.text()).toContain('Failed')
    expect(wrapper.text()).toContain('Migration failed')
    expect(wrapper.text()).toContain('Connection refused')
    expect(wrapper.text()).toContain('Custom summary slot')

    // Re-check emits cleanly
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Re-check'))!
      .trigger('click')
    expect(onRecheck).toHaveBeenCalledTimes(1)

    // Clicking completed step 1 jumps back; future step 3 is disabled
    const stepButtons = wrapper
      .findAll('button[type="button"]')
      .filter((b) => b.text().includes('Verify environment') || b.text().includes('Run tasks'))
    const step1Btn = stepButtons.find((b) => b.text().includes('Verify environment'))!
    const step3Btn = stepButtons.find((b) => b.text().includes('Run tasks'))!
    expect(step3Btn.attributes('disabled')).toBeDefined()
    await step1Btn.trigger('click')
    expect(onStepChange).toHaveBeenCalledWith(1)

    wrapper.unmount()
  })
})
