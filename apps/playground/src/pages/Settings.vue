<script setup lang="ts">
import { ref } from 'vue'
import { Bell, Palette, User } from '@lucide/vue'
import {
  Button,
  FormField,
  FormSection,
  Input,
  RadioGroup,
  RadioGroupItem,
  SettingsLayout,
  Switch,
  Tabs,
  TabsContent,
  useTheme,
  useToast,
  type SettingsNavItem,
} from '@flipozo/admin-ui'

const theme = useTheme()
const toast = useToast()

const activeSection = ref('profile')
const sections: SettingsNavItem[] = [
  { id: 'profile', label: 'Profile', description: 'Display name and email', icon: User },
  { id: 'appearance', label: 'Appearance', description: 'Theme mode and contrast', icon: Palette },
  { id: 'notifications', label: 'Notifications', description: 'Email and security alerts', icon: Bell },
]

const profile = ref({
  name: 'Elena Vance',
  email: 'elena.vance@example.com',
  title: 'Principal Operations Lead',
})

const emailDigest = ref(true)
const securityAlerts = ref(true)

function saveProfile() {
  toast.success('Settings saved', 'Your workspace preferences have been updated.')
}
</script>

<template>
  <SettingsLayout v-model="activeSection" title="Settings" :items="sections">
    <template #actions>
      <Button shortcut="⌘S" size="sm" @click="saveProfile">Save</Button>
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

      <TabsContent value="appearance" class="mt-0">
        <FormSection title="Theme Mode" description="Choose light, dark, or system preference.">
          <RadioGroup
            :model-value="theme.mode.value"
            @update:model-value="theme.setTheme($event as 'light' | 'dark' | 'system')"
          >
            <label class="flex items-center gap-2.5 text-sm cursor-pointer">
              <RadioGroupItem value="light" />
              <span>Light</span>
            </label>
            <label class="flex items-center gap-2.5 text-sm cursor-pointer">
              <RadioGroupItem value="dark" />
              <span>Dark</span>
            </label>
            <label class="flex items-center gap-2.5 text-sm cursor-pointer">
              <RadioGroupItem value="system" />
              <span>System</span>
            </label>
          </RadioGroup>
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
