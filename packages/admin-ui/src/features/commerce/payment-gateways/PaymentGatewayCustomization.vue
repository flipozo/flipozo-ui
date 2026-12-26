<script setup lang="ts">
import { useDraftField, useSettingsForm } from '../../settings/useSettingsForm'
import { computed, ref, watch } from 'vue'
import { ChevronLeft, Image as ImageIcon, Info } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { TextEditor } from '@/components/ui/text-editor'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { FormField } from '@/components/admin'
import { resolveGatewayLogo } from './defaultLogos'
import type { PaymentGatewayItem, SaveCustomizationPayload } from './types'

const props = withDefaults(
  defineProps<{
    gateway: PaymentGatewayItem
    saving?: boolean
    errors?: Record<string, string>
    uploadError?: string | null
  }>(),
  {
    saving: false,
    errors: () => ({}),
    uploadError: null,
  },
)

const emit = defineEmits<{
  'back-to-gateway': []
  save: [payload: SaveCustomizationPayload]
  'upload-logo': [file: File]
}>()

const gatewayId = () => props.gateway.id
const label = useDraftField(() => props.gateway.customization.label, gatewayId)
const checkoutInstructions = useDraftField(
  () => props.gateway.customization.checkoutInstructions,
  gatewayId,
)
const thankYouInstructions = useDraftField(
  () => props.gateway.customization.thankYouInstructions,
  gatewayId,
)
const fileInputRef = ref<HTMLInputElement | null>(null)
const removeLogo = ref(false)
const logoUrl = computed(() => (removeLogo.value ? undefined : props.gateway.customization.logoUrl))
watch([gatewayId, () => props.gateway.customization.logoUrl], () => {
  removeLogo.value = false
})

function triggerFilePicker() {
  fileInputRef.value?.click()
}

function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  emit('upload-logo', file)
  input.value = ''
}

function handleRemoveLogo() {
  removeLogo.value = true
}

function submitGateway() {
  emit('save', {
    label: label.value.trim(),
    logoUrl: logoUrl.value,
    removeLogo: removeLogo.value,
    checkoutInstructions: checkoutInstructions.value,
    thankYouInstructions: thankYouInstructions.value,
  })
}

const { form, save, handleSubmit } = useSettingsForm(props, submitGateway)
defineExpose({ submit: save })
</script>

<template>
  <form ref="form" @submit.prevent="handleSubmit">
    <Card class="border-border/60">
      <CardHeader class="flex flex-row items-center justify-between border-b border-border/60 p-5">
        <CardTitle class="text-base font-semibold">Customization</CardTitle>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
          @click="emit('back-to-gateway')"
        >
          <ChevronLeft class="size-4" aria-hidden="true" />
          Back to Gateway Settings
        </button>
      </CardHeader>

      <CardContent class="space-y-6 p-5">
        <div class="grid gap-2 md:grid-cols-[190px_minmax(0,1fr)] md:items-center md:gap-6">
          <span class="text-sm font-medium text-foreground">Checkout Label</span>
          <FormField :error="errors[`${gateway.id}.label`] ?? errors.label">
            <template #default="{ id, invalid, describedBy }">
              <Input
                :id="id"
                v-model="label"
                :invalid="invalid"
                :aria-describedby="describedBy"
                placeholder="e.g. Pay with Card"
                aria-label="Checkout Label"
              />
            </template>
          </FormField>
        </div>

        <div class="grid gap-2 md:grid-cols-[190px_minmax(0,1fr)] md:items-center md:gap-6">
          <span class="text-sm font-medium text-foreground">Checkout Logo</span>
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-3">
              <div
                class="flex h-10 w-12 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/30 px-1.5"
              >
                <img
                  v-if="logoUrl || (!removeLogo && resolveGatewayLogo(gateway.id))"
                  :src="logoUrl || resolveGatewayLogo(gateway.id)"
                  :alt="`${gateway.name} logo`"
                  class="max-h-full max-w-full object-contain"
                />
                <ImageIcon v-else class="size-4 text-muted-foreground" aria-hidden="true" />
              </div>

              <input
                ref="fileInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onFileSelected"
              />

              <Button type="button" variant="outline" size="sm" @click="triggerFilePicker">
                {{ logoUrl ? 'Change Logo' : 'Upload Logo' }}
              </Button>

              <button
                v-if="logoUrl"
                type="button"
                class="cursor-pointer text-sm font-medium text-destructive underline underline-offset-4 hover:no-underline"
                @click="handleRemoveLogo"
              >
                Remove
              </button>
            </div>

            <p v-if="uploadError" role="alert" class="text-xs text-destructive">
              {{ uploadError }}
            </p>
          </div>
        </div>

        <TooltipProvider :delay-duration="0">
          <div class="space-y-2">
            <div class="inline-flex items-center gap-1.5">
              <span class="text-sm font-medium text-foreground">Checkout Instructions</span>
              <Tooltip>
                <TooltipTrigger>
                  <button
                    type="button"
                    aria-label="About Checkout Instructions"
                    class="inline-flex cursor-help text-muted-foreground hover:text-foreground"
                  >
                    <Info class="size-3.5" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Shown beneath the payment method option during checkout.
                </TooltipContent>
              </Tooltip>
            </div>
            <TextEditor
              v-model="checkoutInstructions"
              min-height-class="min-h-[160px]"
              placeholder="Optional instructions shown at checkout..."
            />
          </div>

          <div class="space-y-2">
            <div class="inline-flex items-center gap-1.5">
              <span class="text-sm font-medium text-foreground">Thank you page Instruction</span>
              <Tooltip>
                <TooltipTrigger>
                  <button
                    type="button"
                    aria-label="About Thank you page Instruction"
                    class="inline-flex cursor-help text-muted-foreground hover:text-foreground"
                  >
                    <Info class="size-3.5" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Displayed on the order confirmation page after payment completes.
                </TooltipContent>
              </Tooltip>
            </div>
            <TextEditor
              v-model="thankYouInstructions"
              min-height-class="min-h-[160px]"
              placeholder="Optional message shown after successful payment..."
            />
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>

    <div class="mt-4 flex items-center justify-end">
      <Button type="submit" size="sm" :loading="saving">Save Customization</Button>
    </div>
  </form>
</template>
