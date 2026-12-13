import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Combobox,
  DatePicker,
  Input,
  Pagination,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Slider,
  Switch,
  Textarea,
} from '@flipozo/admin-ui'

const meta: Meta = {
  title: 'Primitives/Controls',
  tags: ['autodocs'],
}

export default meta

export const Buttons: StoryObj = {
  render: () => ({
    components: { Button },
    template: `
      <div class="flex flex-wrap gap-3">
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
    `,
  }),
}

export const FormInputs: StoryObj = {
  render: () => ({
    components: {
      Input,
      Textarea,
      Select,
      SelectTrigger,
      SelectValue,
      SelectContent,
      SelectItem,
      Combobox,
      Checkbox,
      Switch,
      RadioGroup,
      RadioGroupItem,
      Slider,
      DatePicker,
    },
    setup() {
      const text = ref('Sample value')
      const notes = ref('')
      const role = ref('editor')
      const combo = ref('vue')
      const checked = ref(true)
      const active = ref(true)
      const radio = ref('a')
      const slider = ref([65])
      const date = ref('2026-12-08')
      const options = [
        { value: 'vue', label: 'Vue 3' },
        { value: 'go', label: 'Laravel Go' },
      ]
      return { text, notes, role, combo, checked, active, radio, slider, date, options }
    },
    template: `
      <div class="max-w-md space-y-4">
        <Input v-model="text" placeholder="Text input" />
        <Input invalid placeholder="Invalid input state" />
        <Textarea v-model="notes" placeholder="Textarea..." />
        <Select v-model="role">
          <SelectTrigger><SelectValue placeholder="Role" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
          </SelectContent>
        </Select>
        <Combobox v-model="combo" :options="options" />
        <DatePicker v-model="date" />
        <div class="flex items-center gap-4">
          <label class="flex items-center gap-2 text-sm"><Checkbox v-model="checked" /> Check</label>
          <label class="flex items-center gap-2 text-sm"><Switch v-model="active" /> Switch</label>
        </div>
        <RadioGroup v-model="radio" orientation="horizontal">
          <label class="flex items-center gap-2 text-sm"><RadioGroupItem value="a" /> Option A</label>
          <label class="flex items-center gap-2 text-sm"><RadioGroupItem value="b" /> Option B</label>
        </RadioGroup>
        <Slider v-model="slider" />
      </div>
    `,
  }),
}

export const DisplayPrimitives: StoryObj = {
  render: () => ({
    components: {
      Avatar,
      Badge,
      Card,
      CardHeader,
      CardTitle,
      CardDescription,
      CardContent,
      Skeleton,
      Pagination,
    },
    setup() {
      const page = ref(2)
      return { page }
    },
    template: `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Avatar name="Elena Vance" />
        </div>
        <Card class="max-w-md">
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Supporting description text.</CardDescription>
          </CardHeader>
          <CardContent class="space-y-2">
            <Skeleton class="h-4 w-3/4" />
            <Skeleton class="h-4 w-1/2" />
          </CardContent>
        </Card>
        <Pagination v-model:page="page" :total="50" :items-per-page="10" />
      </div>
    `,
  }),
}
