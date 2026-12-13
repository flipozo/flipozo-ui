<script setup lang="ts">
import { Search } from '@lucide/vue'
import type { BuilderRow, DeviceKey, ElementDefinition } from '../types'

const props = defineProps<{
  rows: BuilderRow[]
  device: DeviceKey
  catalog: ElementDefinition[]
}>()

const emit = defineEmits<{
  editElement: [rowId: string, colKey: string, elementId: string]
}>()

function getIcon(type: string) {
  return props.catalog.find((e) => e.type === type)?.icon
}
</script>

<template>
  <div
    :class="[
      'mx-auto w-full transition-all duration-200',
      device === 'mobile' ? 'max-w-[390px] border-x border-border' : 'max-w-full',
    ]"
  >
    <template v-for="row in rows" :key="`hprev-${row.id}`">
      <div
        v-if="device === 'desktop' ? row.visibleDesktop : row.visibleMobile"
        :style="{
          minHeight: `${row.height ?? 48}px`,
          backgroundColor: row.background,
          color: row.textColor,
        }"
        :class="[
          'flex items-center justify-between gap-4 px-6 py-1.5',
          row.borderBottom && 'border-b border-border',
        ]"
      >
        <div
          v-for="colKey in row.columnKeys"
          :key="colKey"
          :class="[
            'flex min-w-0 flex-1 items-center gap-3',
            colKey === 'left' && 'justify-start',
            colKey === 'center' && 'justify-center',
            colKey === 'right' && 'justify-end',
          ]"
        >
          <div
            v-for="el in row.columns[colKey]"
            :key="el.id"
            class="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs"
            @click="emit('editElement', row.id, colKey, el.id)"
          >
            <template v-if="el.type === 'logo'">
              <img
                v-if="el.settings.imageUrl"
                :src="String(el.settings.imageUrl)"
                :style="{ maxWidth: `${Number(el.settings.width ?? 180)}px` }"
                alt="Logo"
                class="max-h-10 object-contain"
              />
              <span v-else class="text-lg font-bold tracking-tight">
                {{ el.settings.label || 'FLIPOZO' }}
              </span>
            </template>
            <template v-else-if="el.type === 'main-menu' || el.type === 'menu'">
              <span
                v-for="link in String(el.settings.label || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)"
                :key="link"
                class="font-medium"
              >
                {{ link }}
              </span>
            </template>
            <template v-else-if="el.type === 'search'">
              <span
                class="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-2.5 py-1 text-xs text-muted-foreground"
              >
                <Search class="h-3.5 w-3.5" aria-hidden="true" />
                <span v-if="device !== 'mobile'">{{ el.settings.placeholder }}</span>
              </span>
            </template>
            <template v-else-if="el.type === 'text'">
              <span>{{ el.settings.content }}</span>
            </template>
            <template v-else-if="el.type === 'button'">
              <span class="rounded-md bg-primary px-3 py-1 font-medium text-primary-foreground">
                {{ el.settings.label }}
              </span>
            </template>
            <template v-else-if="el.type === 'divider'">
              <span
                class="inline-block w-px bg-current/30"
                :style="{ height: `${Number(el.settings.height ?? 20)}px` }"
              />
            </template>
            <template v-else-if="el.type === 'space'">
              <span
                class="inline-block"
                :style="{ width: `${Number(el.settings.width ?? 24)}px` }"
              />
            </template>
            <template v-else>
              <component :is="getIcon(el.type)" class="h-4 w-4" aria-hidden="true" />
            </template>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
