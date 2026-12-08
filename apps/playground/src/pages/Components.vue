<script setup lang="ts">
import { ref } from 'vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Combobox,
  DatePicker,
  EmptyState,
  ErrorState,
  FileUpload,
  FormField,
  Input,
  LoadingState,
  PageHeader,
  Slider,
  StatusBadge,
  Switch,
  Textarea,
  useToast,
  type UploadedFileItem,
} from '@flipozo/admin-ui'

const toast = useToast()

const textVal = ref('Editable value')
const notesVal = ref('')
const checked = ref(true)
const switched = ref(false)
const sliderVal = ref([40])
const comboVal = ref('vue')
const dateVal = ref('2026-12-08')
const files = ref<UploadedFileItem[]>([])

const frameworkOptions = [
  { value: 'vue', label: 'Vue 3 + TypeScript' },
  { value: 'go', label: 'Laravel Go' },
  { value: 'inertia', label: 'Inertia.js' },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Component Catalog"
      description="Interactive showcase of @flipozo/admin-ui primitives and admin patterns."
    />

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Buttons &amp; Badges</CardTitle></CardHeader>
        <CardContent class="space-y-4">
          <div class="flex flex-wrap gap-2">
            <Button shortcut="⌘S">Save</Button>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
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
          <Button variant="outline" size="sm" @click="toast.error('Failed', 'Invalid input detected.')">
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
              <Input :id="id" :invalid="invalid" :aria-describedby="describedBy" placeholder="Invalid input" />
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

    <div class="grid gap-6 md:grid-cols-3">
      <EmptyState title="Empty State" description="Shown when a list or search has no items." />
      <ErrorState title="Error State" description="Shown when a request fails." @retry="toast.info('Retrying...')" />
      <Card>
        <CardHeader><CardTitle>Loading State</CardTitle></CardHeader>
        <CardContent><LoadingState :rows="3" /></CardContent>
      </Card>
    </div>
  </div>
</template>
