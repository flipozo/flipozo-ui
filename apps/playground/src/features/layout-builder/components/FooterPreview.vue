<script setup lang="ts">
import type { BuilderRow, DeviceKey, ElementDefinition } from '../types'

const props = defineProps<{
  rows: BuilderRow[]
  device: DeviceKey
  catalog: ElementDefinition[]
}>()

const emit = defineEmits<{
  editElement: [rowId: string, colKey: string, elementId: string]
}>()

function getDef(type: string) {
  return props.catalog.find((e) => e.type === type)
}

function gridClassForRow(row: BuilderRow): string {
  const n = row.columnKeys.length
  if (n === 4) return 'grid gap-4 md:grid-cols-2 lg:grid-cols-4'
  if (n === 2) return 'grid gap-4 md:grid-cols-2'
  return 'grid gap-4'
}
</script>

<template>
  <div
    :class="[
      'mx-auto w-full transition-all duration-200',
      device === 'mobile' ? 'max-w-[390px] border-x border-border' : 'max-w-full',
    ]"
  >
    <template v-for="row in rows" :key="`fprev-${row.id}`">
      <div
        v-if="device === 'desktop' ? row.visibleDesktop : row.visibleMobile"
        :style="{ backgroundColor: row.background, color: row.textColor }"
        :class="['px-6 py-5', row.borderTop && 'border-t border-border']"
      >
        <div :class="gridClassForRow(row)">
          <div v-for="colKey in row.columnKeys" :key="colKey" class="space-y-3">
            <div
              v-for="el in row.columns[colKey]"
              :key="el.id"
              class="cursor-pointer text-xs"
              @click="emit('editElement', row.id, colKey, el.id)"
            >
              <template v-if="el.type === 'logo'">
                <p class="text-base font-bold tracking-wider">
                  {{ el.settings.label || 'FLIPOZO' }}
                </p>
              </template>
              <template v-else-if="el.type === 'menu'">
                <p class="mb-1.5 font-semibold">{{ el.settings.heading }}</p>
                <ul class="space-y-1 opacity-80">
                  <li
                    v-for="lnk in String(el.settings.links || '')
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)"
                    :key="lnk"
                  >
                    {{ lnk }}
                  </li>
                </ul>
              </template>
              <template v-else-if="el.type === 'newsletter'">
                <p class="mb-1 font-semibold">{{ el.settings.heading }}</p>
                <div class="inline-flex items-center gap-1.5">
                  <span
                    class="rounded border border-current/25 bg-white px-2.5 py-1 text-foreground"
                  >
                    {{ el.settings.placeholder }}
                  </span>
                  <span class="rounded bg-primary px-2.5 py-1 font-medium text-primary-foreground">
                    {{ el.settings.buttonLabel }}
                  </span>
                </div>
              </template>
              <template v-else-if="el.type === 'contact-info'">
                <p>{{ el.settings.phone }}</p>
                <p class="opacity-80">{{ el.settings.email }}</p>
              </template>
              <template v-else-if="el.type === 'copyright'">
                <p class="opacity-80">{{ el.settings.text }}</p>
              </template>
              <template v-else-if="el.type === 'text'">
                <p class="opacity-80">{{ el.settings.content }}</p>
              </template>
              <template v-else>
                <span class="inline-flex items-center gap-1.5 opacity-85">
                  <component :is="getDef(el.type)?.icon" class="h-3.5 w-3.5" aria-hidden="true" />
                  {{
                    el.settings.links ||
                    el.settings.methods ||
                    el.settings.label ||
                    getDef(el.type)?.title
                  }}
                </span>
              </template>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
