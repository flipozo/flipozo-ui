<script setup lang="ts">
import { ref } from 'vue'
import { ShieldCheck, User } from '@lucide/vue'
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
    id: 'security',
    label: 'Security & Access',
    icon: ShieldCheck,
    children: [
      { id: 'sessions', label: 'Active Sessions', description: 'Signed-in devices' },
      { id: 'api-keys', label: 'API Keys', description: 'Manage integration tokens' },
    ],
  },
]

const profile = ref({
  name: 'Elena Vance',
  email: 'elena.vance@example.com',
  title: 'Principal Operations Lead',
})

const autoRevokeIdle = ref(true)
const apiKeyPrefix = ref('flz_live_••••••••••••9a2f')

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

      <TabsContent value="sessions" class="mt-0">
        <FormSection
          title="Active Sessions"
          description="Control how signed-in devices stay authenticated."
        >
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium">Auto-revoke idle sessions</p>
              <p class="text-xs text-muted-foreground">Sign out inactive devices after 14 days.</p>
            </div>
            <Switch v-model="autoRevokeIdle" aria-label="Auto-revoke idle sessions" />
          </div>
        </FormSection>
      </TabsContent>

      <TabsContent value="api-keys" class="mt-0">
        <FormSection title="API Keys" description="Tokens used for server-to-server integrations.">
          <FormField label="Active Token">
            <template #default="{ id }">
              <Input :id="id" v-model="apiKeyPrefix" readonly />
            </template>
          </FormField>
        </FormSection>
      </TabsContent>
    </Tabs>
  </SettingsLayout>
</template>
