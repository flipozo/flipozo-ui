<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AuthLayout, Button, FormField, Input, PinInput, useToast } from '@flipozo/admin-ui'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const variant = computed(() => String(route.params.variant || 'classic'))
const page = computed(() =>
  route.params.step ? `reset-${String(route.params.step)}` : String(route.params.page || 'sign-in'),
)

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const code = ref<string[]>([])
const submitting = ref(false)

const meta = computed(() => {
  const prefix = variant.value === 'branded' ? 'Branded · ' : ''
  const map: Record<string, { title: string; description: string }> = {
    'sign-in': { title: `${prefix}Sign In`, description: 'Enter your credentials to continue.' },
    'sign-up': { title: `${prefix}Sign Up`, description: 'Create your workspace account.' },
    '2fa': {
      title: `${prefix}Two-Factor Verification`,
      description: 'Enter the 6-digit code from your authenticator app.',
    },
    'check-email': {
      title: `${prefix}Check Your Email`,
      description: 'We sent a verification link to your inbox.',
    },
    'reset-enter-email': {
      title: `${prefix}Reset Password`,
      description: 'Enter your email to receive a reset link.',
    },
    'reset-check-email': {
      title: `${prefix}Check Your Email`,
      description: 'Follow the instructions sent to your email.',
    },
    'reset-change-password': {
      title: `${prefix}Change Password`,
      description: 'Choose a new password for your account.',
    },
    'reset-password-changed': {
      title: `${prefix}Password Changed`,
      description: 'Your password has been updated successfully.',
    },
  }
  return map[page.value] ?? map['sign-in']!
})

function onSubmit() {
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    toast.success(`${meta.value.title} submitted (demo)`)
  }, 500)
}
</script>

<template>
  <AuthLayout app-name="Acme Admin" :title="meta.title" :description="meta.description">
    <form class="space-y-4" @submit.prevent="onSubmit">
      <template v-if="page === 'sign-in'">
        <FormField v-slot="{ id }" label="Email" required>
          <Input
            :id="id"
            v-model="email"
            name="email"
            type="email"
            autocomplete="username"
            :spellcheck="false"
            placeholder="you@example.com"
          />
        </FormField>
        <FormField v-slot="{ id }" label="Password" required>
          <Input
            :id="id"
            v-model="password"
            name="password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
          />
        </FormField>
        <Button type="submit" class="w-full" :loading="submitting">Sign In</Button>
      </template>

      <template v-else-if="page === 'sign-up'">
        <FormField v-slot="{ id }" label="Email" required>
          <Input
            :id="id"
            v-model="email"
            type="email"
            autocomplete="username"
            :spellcheck="false"
            placeholder="you@example.com"
          />
        </FormField>
        <FormField v-slot="{ id }" label="Password" required>
          <Input
            :id="id"
            v-model="password"
            type="password"
            autocomplete="new-password"
            placeholder="••••••••"
          />
        </FormField>
        <FormField v-slot="{ id }" label="Confirm Password" required>
          <Input
            :id="id"
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="••••••••"
          />
        </FormField>
        <Button type="submit" class="w-full" :loading="submitting">Create Account</Button>
      </template>

      <template v-else-if="page === '2fa'">
        <div class="flex justify-center py-2">
          <PinInput v-model="code" :length="6" />
        </div>
        <Button type="submit" class="w-full" :loading="submitting">Verify Code</Button>
      </template>

      <template v-else-if="page === 'reset-enter-email'">
        <FormField v-slot="{ id }" label="Email" required>
          <Input
            :id="id"
            v-model="email"
            type="email"
            autocomplete="username"
            :spellcheck="false"
            placeholder="you@example.com"
          />
        </FormField>
        <Button type="submit" class="w-full" :loading="submitting">Send Reset Link</Button>
      </template>

      <template v-else-if="page === 'reset-change-password'">
        <FormField v-slot="{ id }" label="New Password" required>
          <Input
            :id="id"
            v-model="password"
            type="password"
            autocomplete="new-password"
            placeholder="••••••••"
          />
        </FormField>
        <FormField v-slot="{ id }" label="Confirm Password" required>
          <Input
            :id="id"
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="••••••••"
          />
        </FormField>
        <Button type="submit" class="w-full" :loading="submitting">Update Password</Button>
      </template>

      <template v-else>
        <p class="text-center text-sm text-muted-foreground">
          {{ meta.description }}
        </p>
        <Button type="button" class="w-full" @click="router.push('/')">Back to Dashboard</Button>
      </template>

      <div class="pt-2 text-center">
        <button
          type="button"
          class="text-xs font-medium text-muted-foreground hover:text-foreground"
          @click="router.push('/')"
        >
          ← Back to Admin Dashboard
        </button>
      </div>
    </form>
  </AuthLayout>
</template>
