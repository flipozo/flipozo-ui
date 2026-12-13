<script setup lang="ts">
import { ChevronDown, LogOut, User } from '@lucide/vue'
import type { AdminUser } from '@/types/navigation'
import { Avatar } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

defineProps<{
  user: AdminUser
}>()

const emit = defineEmits<{
  logout: []
  profile: []
}>()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger>
      <button
        type="button"
        class="flex items-center gap-2 rounded-full p-1 pr-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <Avatar :src="user.avatarUrl" :name="user.name" size="sm" aria-hidden="true" />
        <span class="hidden text-sm font-medium text-foreground sm:inline-block">
          {{ user.name }}
        </span>
        <ChevronDown
          class="hidden h-4 w-4 shrink-0 text-muted-foreground sm:inline-block"
          aria-hidden="true"
        />
        <span class="sr-only">Open user menu</span>
      </button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="w-56">
      <DropdownMenuLabel>
        <div class="flex flex-col space-y-0.5">
          <span class="text-sm font-medium text-foreground">{{ user.name }}</span>
          <span class="truncate text-xs font-normal text-muted-foreground">{{ user.email }}</span>
          <span v-if="user.role" class="text-[11px] font-normal text-muted-foreground">
            {{ user.role }}
          </span>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <slot name="items" />
      <DropdownMenuItem @select="emit('profile')">
        <User class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <span>Profile &amp; Settings</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem destructive @select="emit('logout')">
        <LogOut class="h-4 w-4" aria-hidden="true" />
        <span>Sign out</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
