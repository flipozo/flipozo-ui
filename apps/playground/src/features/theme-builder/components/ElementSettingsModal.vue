<script setup lang="ts">
import { computed } from 'vue'
import { Save, Upload } from '@lucide/vue'
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@flipozo/admin-ui'
import type { BuilderElement, ElementDefinition } from '../types'

const props = defineProps<{
  open: boolean
  element: BuilderElement | null
  definition: ElementDefinition | null
  showStickyTab?: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const logoWidthSlider = computed({
  get: () => [Number(props.element?.settings.width ?? 180)],
  set: (val: number[]) => {
    if (props.element && typeof val[0] === 'number') {
      props.element.settings.width = val[0]
    }
  },
})

function onLogoFileUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !props.element) return
  const reader = new FileReader()
  reader.onload = () => {
    if (props.element && typeof reader.result === 'string') {
      props.element.settings.imageUrl = reader.result
    }
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-lg">
      <DialogHeader>
        <DialogTitle>Configure {{ definition?.title }} settings</DialogTitle>
      </DialogHeader>

      <Tabs v-if="element && showStickyTab" default-value="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="sticky">Sticky header</TabsTrigger>
        </TabsList>

        <TabsContent value="general" class="space-y-4 pt-4">
          <template v-if="element.type === 'logo'">
            <div class="space-y-2">
              <p class="text-sm font-medium text-foreground">Logo image</p>
              <div class="flex items-center gap-3">
                <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-muted">
                  <Upload class="h-3.5 w-3.5" aria-hidden="true" />
                  Upload
                  <input type="file" accept="image/*" class="hidden" @change="onLogoFileUpload" />
                </label>
                <img
                  v-if="element.settings.imageUrl"
                  :src="String(element.settings.imageUrl)"
                  alt="Logo preview"
                  class="h-8 max-w-[120px] object-contain"
                />
              </div>
            </div>
            <FormField v-slot="{ id }" label="Fallback Logo Text">
              <Input :id="id" v-model="element.settings.label as string" />
            </FormField>
            <div class="space-y-2">
              <p class="text-sm font-medium text-foreground">Logo width</p>
              <div class="flex items-center gap-3">
                <Slider v-model="logoWidthSlider" :min="60" :max="320" :step="5" class="flex-1" />
                <div class="flex items-center gap-1">
                  <Input v-model.number="element.settings.width as number" type="number" class="h-8 w-20 text-center" />
                  <span class="text-xs text-muted-foreground">px</span>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-between pt-1">
              <span class="text-sm font-medium text-foreground">Add width and height attributes</span>
              <Switch v-model="element.settings.addDimensions as boolean" />
            </div>
          </template>

          <template v-else-if="element.type === 'text'">
            <FormField v-slot="{ id }" label="Text / HTML Content">
              <Textarea :id="id" v-model="element.settings.content as string" :rows="4" />
            </FormField>
          </template>

          <template v-else-if="element.type === 'button'">
            <FormField v-slot="{ id }" label="Label">
              <Input :id="id" v-model="element.settings.label as string" />
            </FormField>
            <FormField v-slot="{ id }" label="Link URL">
              <Input :id="id" v-model="element.settings.href as string" />
            </FormField>
            <FormField v-if="'variant' in element.settings" v-slot="{ id }" label="Variant">
              <Select v-model="element.settings.variant as string">
                <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="outline">Outline</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </template>

          <template v-else>
            <FormField v-for="key in Object.keys(element.settings)" :key="key" v-slot="{ id }" :label="key">
              <Switch v-if="typeof element.settings[key] === 'boolean'" v-model="element.settings[key] as boolean" />
              <Input v-else-if="typeof element.settings[key] === 'number'" :id="id" v-model.number="element.settings[key] as number" type="number" />
              <Input v-else :id="id" v-model="element.settings[key] as string" />
            </FormField>
          </template>
        </TabsContent>

        <TabsContent value="sticky" class="space-y-4 pt-4">
          <FormField v-if="element.type === 'logo'" v-slot="{ id }" label="Sticky Logo Width (px)">
            <Input :id="id" v-model.number="element.settings.stickyWidth as number" type="number" />
          </FormField>
          <p v-else class="text-sm text-muted-foreground">
            This element inherits sticky behavior from Header Settings.
          </p>
        </TabsContent>
      </Tabs>

      <div v-else-if="element" class="space-y-4">
        <FormField v-for="key in Object.keys(element.settings)" :key="key" v-slot="{ id }" :label="key">
          <Textarea
            v-if="key === 'content' || key === 'links'"
            :id="id"
            v-model="element.settings[key] as string"
            :rows="3"
          />
          <Switch v-else-if="typeof element.settings[key] === 'boolean'" v-model="element.settings[key] as boolean" />
          <Input v-else-if="typeof element.settings[key] === 'number'" :id="id" v-model.number="element.settings[key] as number" type="number" />
          <Input v-else :id="id" v-model="element.settings[key] as string" />
        </FormField>
      </div>

      <DialogFooter class="pt-2">
        <Button @click="emit('update:open', false)">
          <Save class="h-4 w-4" aria-hidden="true" />
          Save
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
