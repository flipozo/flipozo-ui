<script setup lang="ts">
import { ref } from 'vue'
import { CreditCard, GripVertical, ChevronUp, ChevronDown } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useSortableItems } from '@/components/ui/sortable-list/useSortableItems'
import { cn } from '@/lib/cn'
import { PAYMENT_GATEWAY_DEFAULT_LOGOS, resolveGatewayLogo } from './defaultLogos'
import type { PaymentGatewayItem } from './types'

const props = defineProps<{
  gateways: PaymentGatewayItem[]
}>()

const emit = defineEmits<{
  select: [id: string]
  reorder: [ids: string[]]
}>()

const { draggingId, dragOverId, statusText, moveItem, onDragStart, onDragOver, onDrop, onDragEnd } =
  useSortableItems(
    () => props.gateways,
    (gw) => gw.name,
    (items) =>
      emit(
        'reorder',
        items.map((item) => item.id),
      ),
  )
const failedLogos = ref<Set<string>>(new Set())

function logoSrc(gw: PaymentGatewayItem): string | undefined {
  if (failedLogos.value.has(gw.id)) {
    return PAYMENT_GATEWAY_DEFAULT_LOGOS[gw.id.trim().toLowerCase()]
  }
  return resolveGatewayLogo(gw.id, gw.logoUrl)
}

function onLogoError(id: string) {
  if (failedLogos.value.has(id)) return
  const next = new Set(failedLogos.value)
  next.add(id)
  failedLogos.value = next
}
</script>

<template>
  <Card class="border-border/60 p-5">
    <p role="status" class="sr-only">{{ statusText }}</p>
    <TooltipProvider :delay-duration="0">
      <CardContent class="divide-y divide-border/60 p-0">
        <div
          v-for="(gw, index) in gateways"
          :key="gw.id"
          draggable="true"
          :class="
            cn(
              'flex items-center justify-between gap-2 py-4 sm:gap-4 first:pt-0 last:pb-0 transition-opacity',
              draggingId === gw.id && 'opacity-50',
              dragOverId === gw.id && draggingId !== gw.id && 'bg-muted/60',
            )
          "
          @dragstart="onDragStart(gw.id, $event)"
          @dragover="onDragOver(gw.id, $event)"
          @drop="onDrop(gw.id, $event)"
          @dragend="onDragEnd"
        >
          <div class="flex min-w-0 items-start gap-2 sm:gap-3.5">
            <div class="flex shrink-0 flex-col items-center">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                class="size-8"
                :aria-label="`Move ${gw.name} up`"
                :aria-disabled="index === 0"
                @click="moveItem(index, index - 1, $event)"
                ><ChevronUp class="size-4" aria-hidden="true"
              /></Button>
              <Tooltip>
                <TooltipTrigger>
                  <button
                    type="button"
                    class="mt-1 inline-flex shrink-0 cursor-grab text-muted-foreground/50 hover:text-muted-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                    :aria-label="`Reorder ${gw.name}. Use up and down arrow keys.`"
                    aria-keyshortcuts="ArrowUp ArrowDown"
                    @keydown.up.prevent="moveItem(index, index - 1, $event)"
                    @keydown.down.prevent="moveItem(index, index + 1, $event)"
                  >
                    <GripVertical class="size-4" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent class="max-w-[230px] px-3 py-2 text-xs font-normal leading-relaxed">
                  Drag or use the up and down arrows to change checkout order.
                </TooltipContent>
              </Tooltip>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                class="size-8"
                :aria-label="`Move ${gw.name} down`"
                :aria-disabled="index === gateways.length - 1"
                @click="moveItem(index, index + 1, $event)"
                ><ChevronDown class="size-4" aria-hidden="true"
              /></Button>
            </div>

            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2.5">
                <img
                  v-if="logoSrc(gw)"
                  :src="logoSrc(gw)"
                  :alt="gw.name"
                  class="h-5 w-auto max-w-[120px] shrink-0 object-contain"
                  @error="onLogoError(gw.id)"
                />
                <span
                  v-else
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-title"
                >
                  <CreditCard class="size-4 text-muted-foreground" aria-hidden="true" />
                  {{ gw.name }}
                </span>

                <Badge
                  :variant="gw.enabled ? 'success' : 'outline'"
                  radius="md"
                  :class="
                    cn(
                      'px-2 py-0.5 text-[11px] font-medium',
                      !gw.enabled && 'border-transparent bg-muted text-muted-foreground',
                    )
                  "
                >
                  {{ gw.enabled ? 'Active' : 'Disabled' }}
                </Badge>
              </div>

              <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {{ gw.description }}
              </p>
            </div>
          </div>

          <div class="shrink-0">
            <Button type="button" size="sm" @click="emit('select', gw.id)">Manage</Button>
          </div>
        </div>
      </CardContent>
    </TooltipProvider>
  </Card>
</template>
