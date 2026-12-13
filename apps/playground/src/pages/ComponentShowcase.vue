<script setup lang="ts">
import { ref } from 'vue'
import { Upload } from '@lucide/vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Autocomplete,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  ColorField,
  ColorSwatchPicker,
  Combobox,
  DatePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Editable,
  EmptyState,
  ErrorState,
  FileUpload,
  FormField,
  GettingStarted,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  LoadingState,
  NumberField,
  PageHeader,
  Pagination,
  PinInput,
  Progress,
  RecentActivities,
  RadioGroup,
  RadioGroupItem,
  Rating,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Slider,
  SortableList,
  StatusBadge,
  Stepper,
  Switch,
  TagGroup,
  TagsInput,
  TextEditor,
  Textarea,
  TimeField,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tree,
  useToast,
  type UploadedFileItem,
  type GettingStartedItem,
  type RecentActivityItem,
} from '@flipozo/admin-ui'

const toast = useToast()

const textVal = ref('Editable value')
const notesVal = ref('')
const checked = ref(true)
const switched = ref(false)
const radioVal = ref('standard')
const sliderVal = ref([40])
const selectVal = ref('admin')
const comboVal = ref('vue')
const autoVal = ref('')
const dateVal = ref('2026-12-08')
const numVal = ref(5)
const pinVal = ref<string[]>([])
const tagsVal = ref(['vue', 'laravel-go'])
const ratingVal = ref(4)
const progressVal = ref(68)
const toggleVal = ref(false)
const toggleGroupVal = ref('list')
const colorVal = ref('#253241')
const editableVal = ref('Inline editable title')
const stepVal = ref(2)
const tagItems = ref([
  { id: 't1', label: 'Production' },
  { id: 't2', label: 'Beta' },
  { id: 't3', label: 'Admin' },
])
const treeItems = [
  {
    id: 'src',
    title: 'src',
    children: [
      { id: 'btn', title: 'Button.vue' },
      { id: 'tbl', title: 'DataTable.vue' },
    ],
  },
  { id: 'pkg', title: 'package.json' },
]
const files = ref<UploadedFileItem[]>([])

const frameworkOptions = [
  { value: 'vue', label: 'Vue 3 + TypeScript' },
  { value: 'go', label: 'Laravel Go' },
  { value: 'inertia', label: 'Inertia.js' },
]
const demoPage = ref(1)
const sortableItems = ref([
  { id: 's1', label: 'Hero Banner', description: 'Top homepage showcase' },
  { id: 's2', label: 'Featured Products', description: '4-column product grid' },
  { id: 's3', label: 'Customer Reviews', description: 'Verified buyer testimonials' },
  { id: 's4', label: 'Newsletter Signup', description: 'Footer subscription block' },
])
const editorHtml = ref('<p>This email footer will be used for all emails sent from your store.</p>')
const gettingStartedItems = ref<GettingStartedItem[]>([
  { id: 'pages', label: 'Setup Pages', completed: false },
  { id: 'store-details', label: 'Add Details to Store', completed: true },
  { id: 'first-product', label: 'Add Your First Product', completed: true },
  { id: 'payments', label: 'Setup Payment Methods', completed: true },
  { id: 'bricks', label: 'Install Bricks Addon', completed: true },
])
function toggleGettingStartedItem(id: string) {
  const item = gettingStartedItems.value.find((entry) => entry.id === id)
  if (item) {
    item.completed = !item.completed
  }
}
const recentActivities: RecentActivityItem[] = [
  {
    id: 'c-act-1',
    title: 'Order status updated',
    timestamp: 'October 24, 2026 12:21 pm',
    description: 'Order status has been updated from on-hold to processing',
    actor: 'By Abhishek',
    period: 'today',
  },
  {
    id: 'c-act-2',
    title: 'Order status updated',
    timestamp: 'October 24, 2026 12:21 pm',
    description: 'Order status has been updated from processing to completed',
    actor: 'By Abhishek',
    period: 'today',
  },
  {
    id: 'c-act-3',
    title: 'Order Created',
    timestamp: 'October 24, 2026 12:21 pm',
    actor: 'By Elena Vance',
    period: 'yesterday',
  },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Component Catalog" />

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Buttons &amp; Badges</CardTitle></CardHeader>
        <CardContent class="space-y-4">
          <div class="flex flex-wrap gap-2">
            <Button shortcut="⌘S">Save</Button>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="dashed">
              <Upload aria-hidden="true" />
              Add Media
            </Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button variant="outline">Dropdown Menu</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem @select="toast.info('Edit clicked')">Edit item</DropdownMenuItem>
                <DropdownMenuItem @select="toast.info('Duplicate clicked')"
                  >Duplicate</DropdownMenuItem
                >
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive @select="toast.error('Delete clicked')">
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Badge>Default</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="destructive">Error</Badge>
            <StatusBadge status="in_progress" />
            <Avatar name="Elena Vance" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Toasts &amp; Feedback</CardTitle></CardHeader>
        <CardContent class="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" @click="toast.success('Saved', 'Changes persisted.')">
            Success Toast
          </Button>
          <Button
            variant="outline"
            size="sm"
            @click="toast.error('Failed', 'Invalid input detected.')"
          >
            Error Toast
          </Button>
          <Button variant="outline" size="sm" @click="toast.warning('Warning', 'Quota at 85%.')">
            Warning Toast
          </Button>
          <Button variant="outline" size="sm" @click="toast.info('Info', 'Sync scheduled.')">
            Info Toast
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Form Controls</CardTitle></CardHeader>
        <CardContent class="space-y-4">
          <FormField label="Text Input" help="Supports error & disabled states">
            <template #default="{ id }">
              <Input :id="id" v-model="textVal" />
            </template>
          </FormField>
          <FormField label="Error State" error="This field is required by the server.">
            <template #default="{ id, invalid, describedBy }">
              <Input
                :id="id"
                :invalid="invalid"
                :aria-describedby="describedBy"
                placeholder="Invalid input"
              />
            </template>
          </FormField>
          <FormField label="Select Dropdown">
            <template #default="{ id }">
              <Select v-model="selectVal">
                <SelectTrigger :id="id">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </template>
          </FormField>
          <FormField label="Autocomplete">
            <template #default="{ id }">
              <Autocomplete :id="id" v-model="autoVal" :options="frameworkOptions" />
            </template>
          </FormField>
          <FormField label="Combobox">
            <template #default="{ id }">
              <Combobox :id="id" v-model="comboVal" :options="frameworkOptions" />
            </template>
          </FormField>
          <FormField label="Date Picker">
            <template #default="{ id }">
              <DatePicker :id="id" v-model="dateVal" />
            </template>
          </FormField>
          <FormField label="Notes">
            <template #default="{ id }">
              <Textarea :id="id" v-model="notesVal" placeholder="Enter notes..." />
            </template>
          </FormField>
          <div class="flex flex-wrap items-center gap-6">
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox v-model="checked" />
              <span>Checkbox</span>
            </label>
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <Switch v-model="switched" />
              <span>Switch</span>
            </label>
          </div>
          <div class="space-y-2">
            <span class="block text-sm font-medium text-foreground">Radio Group</span>
            <RadioGroup v-model="radioVal" class="flex flex-wrap gap-5">
              <label class="flex items-center gap-2 text-sm cursor-pointer">
                <RadioGroupItem value="standard" />
                <span>Standard</span>
              </label>
              <label class="flex items-center gap-2 text-sm cursor-pointer">
                <RadioGroupItem value="express" />
                <span>Express</span>
              </label>
              <label class="flex items-center gap-2 text-sm cursor-not-allowed opacity-60">
                <RadioGroupItem value="disabled" disabled />
                <span>Disabled</span>
              </label>
            </RadioGroup>
          </div>
          <Slider v-model="sliderVal" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>File Upload &amp; Accordion</CardTitle></CardHeader>
        <CardContent class="space-y-5">
          <FileUpload v-model="files" accept=".png,.jpg,.pdf,.csv" multiple />
          <Accordion default-value="item-1">
            <AccordionItem value="item-1">
              <AccordionTrigger>Accessible by default</AccordionTrigger>
              <AccordionContent>
                Built on Reka UI primitives with keyboard navigation and focus management.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>Tailwind CSS v4 tokens</AccordionTrigger>
              <AccordionContent>
                Semantic CSS custom properties mapped via @theme inline.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Inputs, Rating, Tags &amp; Colors</CardTitle></CardHeader>
        <CardContent class="space-y-4">
          <FormField label="Number Field">
            <template #default="{ id }">
              <NumberField :id="id" v-model="numVal" :min="0" :max="100" />
            </template>
          </FormField>
          <FormField label="Time Field">
            <template #default="{ id }">
              <TimeField :id="id" />
            </template>
          </FormField>
          <FormField label="Tags Input">
            <TagsInput v-model="tagsVal" />
          </FormField>
          <FormField label="Tag Group">
            <TagGroup
              :items="tagItems"
              @remove="(id) => (tagItems = tagItems.filter((t) => t.id !== id))"
            />
          </FormField>
          <FormField label="PIN Input">
            <PinInput v-model="pinVal" :length="4" />
          </FormField>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <FormField label="Rating">
              <Rating v-model="ratingVal" aria-label="Rating" />
            </FormField>
            <FormField label="Toggle &amp; Group">
              <div class="flex items-center gap-2">
                <Toggle v-model="toggleVal">Pin</Toggle>
                <ToggleGroup v-model="toggleGroupVal">
                  <ToggleGroupItem value="list">List</ToggleGroupItem>
                  <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </FormField>
          </div>
          <Separator />
          <FormField v-slot="{ id }" label="Color Field &amp; Swatch Picker">
            <div class="space-y-2">
              <ColorSwatchPicker v-model="colorVal" aria-label="Color swatches" />
              <ColorField :id="id" v-model="colorVal" />
            </div>
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Progress, Stepper, Tree &amp; Interactive</CardTitle></CardHeader>
        <CardContent class="space-y-5">
          <FormField :label="`Progress (${progressVal}%)`">
            <Progress v-model="progressVal" />
          </FormField>
          <Stepper
            v-model="stepVal"
            :steps="[
              { step: 1, title: 'Account' },
              { step: 2, title: 'Workspace' },
              { step: 3, title: 'Confirm' },
            ]"
          />
          <Editable v-model="editableVal" />
          <div class="flex flex-wrap items-center gap-3">
            <HoverCard>
              <HoverCardTrigger>
                <Button variant="outline" size="sm">Hover Card</Button>
              </HoverCardTrigger>
              <HoverCardContent>
                <p class="text-sm font-medium">Reka UI 3.0 HoverCard</p>
                <p class="mt-1 text-xs text-muted-foreground">
                  Accessible preview card on hover/focus.
                </p>
              </HoverCardContent>
            </HoverCard>
            <Collapsible>
              <CollapsibleTrigger>
                <Button variant="outline" size="sm">Toggle Collapsible</Button>
              </CollapsibleTrigger>
              <CollapsibleContent
                class="mt-2 rounded-md border border-border p-3 text-xs text-muted-foreground"
              >
                Collapsible section content.
              </CollapsibleContent>
            </Collapsible>
          </div>
          <Tree :items="treeItems" />
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 md:grid-cols-3">
      <EmptyState title="Empty State" description="Shown when a list or search has no items." />
      <ErrorState
        title="Error State"
        description="Shown when a request fails."
        @retry="toast.info('Retrying...')"
      />
      <Card>
        <CardHeader><CardTitle>Loading State</CardTitle></CardHeader>
        <CardContent><LoadingState :rows="3" /></CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader><CardTitle>Pagination</CardTitle></CardHeader>
      <CardContent class="flex flex-wrap items-center justify-between gap-4">
        <span class="text-xs text-muted-foreground">Page {{ demoPage }} of 9 (Total 84)</span>
        <Pagination v-model:page="demoPage" :total="84" :items-per-page="10" />
      </CardContent>
    </Card>

    <Card>
      <CardHeader><CardTitle>Draggable List</CardTitle></CardHeader>
      <CardContent>
        <SortableList v-model="sortableItems" />
      </CardContent>
    </Card>

    <Card>
      <CardHeader><CardTitle>Text Editor</CardTitle></CardHeader>
      <CardContent>
        <TextEditor v-model="editorHtml" placeholder="Write rich text..." />
      </CardContent>
    </Card>

    <Card>
      <CardHeader><CardTitle>Getting Started &amp; Recent Activities</CardTitle></CardHeader>
      <CardContent class="max-w-sm space-y-5">
        <GettingStarted :items="gettingStartedItems" @toggle="toggleGettingStartedItem" />
        <div class="border-t border-dashed border-border" />
        <RecentActivities subtitle="6 new activities" :items="recentActivities" />
      </CardContent>
    </Card>
  </div>
</template>
