<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Button,
  FormField,
  FormSection,
  Input,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useToast,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'
import type { DemoUserRecord } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const userId = computed(() => (route.params.id ? String(route.params.id) : undefined))
const isEdit = computed(() => Boolean(userId.value))

const form = ref<{
  name: string
  email: string
  role: DemoUserRecord['role']
  status: DemoUserRecord['status']
}>({
  name: '',
  email: '',
  role: 'editor',
  status: 'active',
})

const errors = ref<Record<string, string>>({})
const saving = ref(false)

onMounted(async () => {
  if (userId.value) {
    const existing = await mockApi.getUser(userId.value)
    if (existing) {
      form.value = {
        name: existing.name,
        email: existing.email,
        role: existing.role,
        status: existing.status,
      }
    }
  }
})

async function handleSubmit() {
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = 'Full name is required.'
  }
  if (!form.value.email.trim() || !form.value.email.includes('@')) {
    errors.value.email = 'A valid email address is required.'
  }
  if (Object.keys(errors.value).length > 0) return

  saving.value = true
  try {
    await mockApi.saveUser({ id: userId.value, ...form.value })
    toast.success(isEdit.value ? 'User updated' : 'User created', form.value.name)
    router.push('/users')
  } catch (err) {
    const withFields = err as Error & { fieldErrors?: Record<string, string> }
    if (withFields.fieldErrors) {
      errors.value = withFields.fieldErrors
    } else {
      toast.error('Save failed', withFields.message)
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      :title="isEdit ? 'Edit User' : 'Create User'"
      description="Tip: enter an @blocked.example email to test simulated server validation errors."
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="router.push('/users')">Back to Users</Button>
      </template>
    </PageHeader>

    <form class="max-w-2xl space-y-6" @submit.prevent="handleSubmit">
      <FormSection title="Account Details" description="Identity and workspace role assignment.">
        <FormField label="Full Name" required :error="errors.name">
          <template #default="{ id, invalid, describedBy }">
            <Input
              :id="id"
              v-model="form.name"
              :invalid="invalid"
              :aria-describedby="describedBy"
              placeholder="Jane Doe"
            />
          </template>
        </FormField>

        <FormField
          label="Email Address"
          required
          help="Used for sign-in and notifications."
          :error="errors.email"
        >
          <template #default="{ id, invalid, describedBy }">
            <Input
              :id="id"
              v-model="form.email"
              type="email"
              :invalid="invalid"
              :aria-describedby="describedBy"
              placeholder="jane@example.com"
            />
          </template>
        </FormField>

        <div class="grid gap-4 sm:grid-cols-2">
          <FormField label="Role" required>
            <template #default="{ id }">
              <Select v-model="form.role">
                <SelectTrigger :id="id">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </template>
          </FormField>

          <FormField label="Status" required>
            <template #default="{ id }">
              <Select v-model="form.status">
                <SelectTrigger :id="id">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </template>
          </FormField>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" @click="router.push('/users')">Cancel</Button>
          <Button type="submit" :loading="saving">
            {{ isEdit ? 'Save Changes' : 'Create User' }}
          </Button>
        </div>
      </FormSection>
    </form>
  </div>
</template>
