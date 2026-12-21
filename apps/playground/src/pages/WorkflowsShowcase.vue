<script setup lang="ts">
import { ref } from 'vue'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeader,
  Textarea,
} from '@flipozo/admin-ui'
import {
  ConditionBuilder,
  VariablePicker,
  ZoomControls,
  type ConditionGroup,
  type VariableOption,
} from '@flipozo/admin-ui/workflows'

const conditionGroup = ref<ConditionGroup>({
  logic: 'and',
  rules: [
    { id: 'r1', field: 'plan', operator: 'equals', value: 'enterprise' },
    { id: 'r2', field: 'seats', operator: 'gt', value: '10' },
  ],
})

const conditionFields = [
  { value: 'plan', label: 'Plan Tier' },
  { value: 'seats', label: 'Seat Count' },
  { value: 'status', label: 'Account Status' },
  { value: 'country', label: 'Country' },
]

const variables: VariableOption[] = [
  { key: 'user.name', label: 'User Name', description: 'Recipient full name' },
  { key: 'user.email', label: 'User Email', description: 'Primary account email' },
  { key: 'order.total', label: 'Order Total', description: 'Formatted currency amount' },
  { key: 'workspace.name', label: 'Workspace Name', description: 'Current tenant title' },
]

const templateText = ref('Hello {{user.name}}, your order total is {{order.total}}.')
const zoomLevel = ref(100)

function insertVariable(variable: VariableOption) {
  templateText.value = `${templateText.value} {{${variable.key}}}`.trim()
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Workflows &amp; Editors" />

    <Card>
      <CardHeader>
        <CardTitle>Condition Builder</CardTitle>
        <CardDescription>Composable AND/OR rule groups for automation triggers.</CardDescription>
      </CardHeader>
      <CardContent>
        <ConditionBuilder v-model="conditionGroup" :fields="conditionFields" />
      </CardContent>
    </Card>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Variable Picker</CardTitle>
          <CardDescription
            >Insert dynamic template tokens into message or email bodies.</CardDescription
          >
        </CardHeader>
        <CardContent class="space-y-3">
          <VariablePicker :variables="variables" @select="insertVariable" />
          <Textarea v-model="templateText" :rows="3" :maxlength="240" show-count />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Canvas Zoom Controls</CardTitle>
          <CardDescription>Step zoom in/out and reset controls for visual editors.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <ZoomControls v-model="zoomLevel" />
          <div
            class="flex h-32 items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-muted/30"
          >
            <div
              class="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-transform duration-150"
              :style="{ transform: `scale(${zoomLevel / 100})` }"
            >
              Canvas Preview ({{ zoomLevel }}%)
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
