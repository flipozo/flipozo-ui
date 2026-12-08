<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { AlertTriangle, Copy, RotateCcw } from '@lucide/vue'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  PageHeader,
  useTheme,
  useToast,
} from '@flipozo/admin-ui'

const theme = useTheme()
const toast = useToast()

const primaryColor = ref('#253241')
const radius = ref('0.5rem')

const presets = [
  { name: 'Brand Slate (Default)', hex: '#253241' },
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Rose', hex: '#e11d48' },
]

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim()
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const norm = [r, g, b].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * norm[0]! + 0.7152 * norm[1]! + 0.0722 * norm[2]!
}

const contrastWithWhite = computed(() => {
  const rgb = hexToRgb(primaryColor.value)
  if (!rgb) return 0
  const l1 = 1
  const l2 = relativeLuminance(rgb)
  return Number(((l1 + 0.05) / (l2 + 0.05)).toFixed(2))
})

const lowContrast = computed(() => contrastWithWhite.value > 0 && contrastWithWhite.value < 4.5)

watch([primaryColor, radius], ([nextColor, nextRadius]) => {
  if (typeof document === 'undefined') return
  if (hexToRgb(nextColor)) {
    document.documentElement.style.setProperty('--admin-primary', nextColor)
    document.documentElement.style.setProperty('--admin-ring', nextColor)
  }
  document.documentElement.style.setProperty('--admin-radius', nextRadius)
})

function resetTokens() {
  primaryColor.value = '#253241'
  radius.value = '0.5rem'
  theme.setTheme('system')
  if (typeof document !== 'undefined') {
    document.documentElement.style.removeProperty('--admin-primary')
    document.documentElement.style.removeProperty('--admin-ring')
    document.documentElement.style.removeProperty('--admin-radius')
  }
  toast.info('Theme reset', 'Restored default design tokens.')
}

const cssSnippet = computed(
  () => `:root {\n  --admin-primary: ${primaryColor.value};\n  --admin-ring: ${primaryColor.value};\n  --admin-radius: ${radius.value};\n}`,
)

async function copyTokens() {
  try {
    await navigator.clipboard.writeText(cssSnippet.value)
    toast.success('Copied CSS tokens', 'Paste into your application stylesheet.')
  } catch {
    toast.error('Copy failed', 'Clipboard API unavailable.')
  }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Theme Lab"
      description="Customize semantic CSS tokens live, verify WCAG AA contrast, and copy CSS overrides."
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="resetTokens">
          <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </Button>
        <Button size="sm" @click="copyTokens">
          <Copy class="h-3.5 w-3.5" aria-hidden="true" />
          Copy CSS
        </Button>
      </template>
    </PageHeader>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Token Controls</CardTitle>
          <CardDescription>Changes apply immediately across all components.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-5">
          <div class="space-y-2">
            <span class="text-sm font-medium">Mode</span>
            <div class="flex gap-2">
              <Button
                v-for="m in (['light', 'dark', 'system'] as const)"
                :key="m"
                size="sm"
                :variant="theme.mode.value === m ? 'primary' : 'outline'"
                class="capitalize"
                @click="theme.setTheme(m)"
              >
                {{ m }}
              </Button>
            </div>
          </div>

          <FormField label="Primary Color (Hex)">
            <template #default="{ id }">
              <div class="flex items-center gap-2">
                <input
                  v-model="primaryColor"
                  type="color"
                  aria-label="Pick primary color"
                  class="h-9 w-11 cursor-pointer rounded border border-border bg-card p-1"
                />
                <Input :id="id" v-model="primaryColor" class="max-w-40 font-mono" />
              </div>
            </template>
          </FormField>

          <div class="flex flex-wrap gap-2">
            <Button
              v-for="preset in presets"
              :key="preset.hex"
              size="sm"
              variant="outline"
              @click="primaryColor = preset.hex"
            >
              <span
                class="h-3 w-3 rounded-full"
                :style="{ backgroundColor: preset.hex }"
              />
              {{ preset.name }}
            </Button>
          </div>

          <div
            v-if="lowContrast"
            role="alert"
            class="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-xs text-warning"
          >
            <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Contrast with white text is {{ contrastWithWhite }}:1 (below WCAG AA 4.5:1). Choose a darker shade or adjust <code>--admin-primary-foreground</code>.
            </span>
          </div>

          <div class="space-y-2">
            <span class="text-sm font-medium">Corner Radius</span>
            <div class="flex gap-2">
              <Button
                v-for="r in ['0.25rem', '0.5rem', '0.75rem']"
                :key="r"
                size="sm"
                :variant="radius === r ? 'primary' : 'outline'"
                @click="radius = r"
              >
                {{ r }}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generated CSS Override</CardTitle>
          <CardDescription>Contrast vs white: {{ contrastWithWhite }}:1</CardDescription>
        </CardHeader>
        <CardContent>
          <pre class="overflow-x-auto rounded-md border border-border bg-muted p-4 text-xs font-mono text-foreground">{{ cssSnippet }}</pre>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
