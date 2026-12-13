<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  FormField,
  FormSection,
  Input,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  useToast,
} from '@flipozo/admin-ui'

const route = useRoute()
const toast = useToast()

const variant = computed(() => String(route.params.variant || 'vertical'))

const titleMap: Record<string, string> = {
  vertical: 'Form Layouts — Vertical Form',
  horizontal: 'Form Layouts — Horizontal Form',
  'sticky-actions': 'Form Layouts — Sticky Actions',
}

const pageTitle = computed(() => titleMap[variant.value] ?? 'Form Layouts')

const saving = ref(false)
const form = ref({
  name: 'Acme Storefront',
  email: 'ops@acme.example',
  country: 'us',
  bio: 'Primary B2B commerce workspace.',
  notifications: true,
})

function handleSubmit() {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success('Form saved successfully')
  }, 500)
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="pageTitle">
      <template #actions>
        <Button shortcut="⌘S" :loading="saving" @click="handleSubmit">Save</Button>
      </template>
    </PageHeader>

    <!-- Vertical Form -->
    <Card v-if="variant === 'vertical'" class="max-w-2xl">
      <CardHeader>
        <CardTitle>Workspace Profile</CardTitle>
      </CardHeader>
      <form @submit.prevent="handleSubmit">
        <CardContent class="space-y-4">
          <FormField v-slot="{ id }" label="Workspace Name" required>
            <Input :id="id" v-model="form.name" placeholder="Enter workspace name" />
          </FormField>
          <FormField v-slot="{ id }" label="Contact Email" required>
            <Input :id="id" v-model="form.email" type="email" placeholder="name@example.com" />
          </FormField>
          <FormField v-slot="{ id }" label="Region">
            <Select v-model="form.country">
              <SelectTrigger :id="id">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="us">United States</SelectItem>
                <SelectItem value="eu">Europe</SelectItem>
                <SelectItem value="ap">Asia Pacific</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <FormField v-slot="{ id }" label="Description">
            <Textarea :id="id" v-model="form.bio" :rows="3" />
          </FormField>
          <div class="flex items-center justify-between pt-2">
            <span class="text-sm text-foreground">Enable email notifications</span>
            <Switch v-model="form.notifications" />
          </div>
        </CardContent>
        <CardFooter class="flex justify-end gap-2">
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="submit" shortcut="⌘S" :loading="saving">Save</Button>
        </CardFooter>
      </form>
    </Card>

    <!-- Horizontal Form -->
    <Card v-else-if="variant === 'horizontal'" class="max-w-3xl">
      <CardHeader>
        <CardTitle>Account Settings</CardTitle>
      </CardHeader>
      <form @submit.prevent="handleSubmit">
        <CardContent class="space-y-5">
          <div class="grid gap-2 md:grid-cols-3 md:items-center">
            <label for="h-name" class="text-sm font-medium text-foreground">Workspace Name</label>
            <div class="md:col-span-2">
              <Input id="h-name" v-model="form.name" />
            </div>
          </div>
          <div class="grid gap-2 md:grid-cols-3 md:items-center">
            <label for="h-email" class="text-sm font-medium text-foreground">Contact Email</label>
            <div class="md:col-span-2">
              <Input id="h-email" v-model="form.email" type="email" />
            </div>
          </div>
          <div class="grid gap-2 md:grid-cols-3 md:items-center">
            <label for="h-region" class="text-sm font-medium text-foreground">Region</label>
            <div class="md:col-span-2">
              <Select v-model="form.country">
                <SelectTrigger id="h-region">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="eu">Europe</SelectItem>
                  <SelectItem value="ap">Asia Pacific</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="grid gap-2 md:grid-cols-3 md:items-start">
            <label for="h-bio" class="pt-2 text-sm font-medium text-foreground">Description</label>
            <div class="md:col-span-2">
              <Textarea id="h-bio" v-model="form.bio" :rows="3" />
            </div>
          </div>
          <div class="grid gap-2 md:grid-cols-3 md:items-center">
            <span class="text-sm font-medium text-foreground">Notifications</span>
            <div class="flex items-center gap-3 md:col-span-2">
              <Switch v-model="form.notifications" />
              <span class="text-sm text-muted-foreground">Receive operational digest emails</span>
            </div>
          </div>
        </CardContent>
        <CardFooter class="flex justify-end gap-2">
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="submit" shortcut="⌘S" :loading="saving">Save</Button>
        </CardFooter>
      </form>
    </Card>

    <!-- Sticky Actions Form -->
    <div v-else class="space-y-6 pb-20">
      <Card>
        <CardContent class="space-y-6 pt-6">
          <FormSection
            title="General Information"
            description="Basic details displayed across invoices and notifications."
          >
            <FormField v-slot="{ id }" label="Workspace Name" required>
              <Input :id="id" v-model="form.name" />
            </FormField>
            <FormField v-slot="{ id }" label="Contact Email" required>
              <Input :id="id" v-model="form.email" type="email" />
            </FormField>
          </FormSection>

          <FormSection
            title="Regional Preferences"
            description="Configure default region and summary copy."
          >
            <FormField v-slot="{ id }" label="Region">
              <Select v-model="form.country">
                <SelectTrigger :id="id">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="eu">Europe</SelectItem>
                  <SelectItem value="ap">Asia Pacific</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField v-slot="{ id }" label="Description">
              <Textarea :id="id" v-model="form.bio" :rows="4" />
            </FormField>
          </FormSection>
        </CardContent>
      </Card>

      <div
        class="sticky bottom-0 flex items-center justify-end gap-2 rounded-lg border border-border bg-card px-6 py-3"
      >
        <Button variant="outline">Discard</Button>
        <Button shortcut="⌘S" :loading="saving" @click="handleSubmit">Save</Button>
      </div>
    </div>
  </div>
</template>
