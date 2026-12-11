<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  AuthLayout,
  Badge,
  Button,
  Checkbox,
  FormField,
  Input,
  useToast,
} from '@flipozo/admin-ui'

const router = useRouter()
const toast = useToast()

const email = ref('elena.vance@example.com')
const password = ref('demo-password')
const remember = ref(true)
const errors = ref<Record<string, string>>({})
const loading = ref(false)

async function handleLogin() {
  errors.value = {}
  if (!email.value.includes('@')) {
    errors.value.email = 'Please enter a valid email address.'
  }
  if (password.value.length < 4) {
    errors.value.password = 'Password must be at least 4 characters.'
  }
  if (Object.keys(errors.value).length > 0) return

  loading.value = true
  await new Promise((r) => setTimeout(r, 250))
  loading.value = false
  toast.success('Signed in (simulated)', 'Welcome back to Acme Admin.')
  router.push('/')
}
</script>

<template>
  <AuthLayout
    app-name="Acme Admin"
    title="Sign in to Playground"
    description="Simulated authentication — no backend or real credentials required."
  >
    <form class="space-y-4" @submit.prevent="handleLogin">
      <div class="flex justify-center">
        <Badge variant="info">Demo Mode (Simulated Auth)</Badge>
      </div>

      <FormField label="Email" required :error="errors.email">
        <template #default="{ id, invalid, describedBy }">
          <Input
            :id="id"
            v-model="email"
            name="email"
            type="email"
            autocomplete="username"
            spellcheck="false"
            :invalid="invalid"
            :aria-describedby="describedBy"
          />
        </template>
      </FormField>

      <FormField label="Password" required :error="errors.password">
        <template #default="{ id, invalid, describedBy }">
          <Input
            :id="id"
            v-model="password"
            name="password"
            type="password"
            autocomplete="current-password"
            :invalid="invalid"
            :aria-describedby="describedBy"
          />
        </template>
      </FormField>

      <label class="flex items-center gap-2 text-sm cursor-pointer">
        <Checkbox v-model="remember" />
        <span>Keep me signed in</span>
      </label>

      <Button type="submit" class="w-full" :loading="loading">
        Sign In
      </Button>
    </form>

    <template #footer>
      <a href="/" class="text-primary hover:underline" @click.prevent="router.push('/')">
        Return to Dashboard
      </a>
    </template>
  </AuthLayout>
</template>
