<script setup lang="ts">
import { ref } from 'vue'
import { Bell, User } from '@lucide/vue'
import {
  Button,
  FormField,
  FormSection,
  Input,
  SettingsLayout,
  Switch,
  Tabs,
  TabsContent,
  type SettingsNavItem,
} from '@flipozo/admin-ui'

const activeSection = ref('profile')
const sections: SettingsNavItem[] = [
  { id: 'profile', label: 'Profile', description: 'Display name and email', icon: User },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Email and security alerts',
    icon: Bell,
  },
]

const profile = ref({
  name: 'Elena Vance',
  email: 'elena.vance@example.com',
  title: 'Principal Operations Lead',
})

const emailDigest = ref(true)
const securityAlerts = ref(true)

const saving = ref(false)

function saveProfile() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    saving.value = false
  }, 1200)
}
</script>

<template>
  <SettingsLayout v-model="activeSection" title="Settings" :items="sections">
    <template #actions>
      <Button shortcut="⌘S" :loading="saving" @click="saveProfile">Save</Button>
    </template>

    <Tabs v-model="activeSection">
      <TabsContent value="profile" class="mt-0">
        <FormSection title="Profile Information" description="Update your display name and email.">
          <FormField label="Display Name" required>
            <template #default="{ id }">
              <Input :id="id" v-model="profile.name" />
            </template>
          </FormField>
          <FormField label="Email Address" required>
            <template #default="{ id }">
              <Input :id="id" v-model="profile.email" type="email" />
            </template>
          </FormField>
          <FormField label="Job Title">
            <template #default="{ id }">
              <Input :id="id" v-model="profile.title" />
            </template>
          </FormField>
        </FormSection>
      </TabsContent>

      <TabsContent value="notifications" class="mt-0">
        <FormSection title="Email Preferences" description="Control automated alerts.">
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium">Weekly Activity Digest</p>
              <p class="text-xs text-muted-foreground">Receive a summary every Monday morning.</p>
            </div>
            <Switch v-model="emailDigest" aria-label="Weekly Activity Digest" />
          </div>
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium">Security Alerts</p>
              <p class="text-xs text-muted-foreground">Notify on new sign-ins and role changes.</p>
            </div>
            <Switch v-model="securityAlerts" aria-label="Security Alerts" />
          </div>
        </FormSection>
      </TabsContent>
    </Tabs>
  </SettingsLayout>
</template>
