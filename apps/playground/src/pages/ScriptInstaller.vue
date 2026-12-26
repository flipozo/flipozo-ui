<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Database, Server, ShieldCheck } from '@lucide/vue'
import {
  Badge,
  Button,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StatusBadge,
  Switch,
  useToast,
} from '@flipozo/admin-ui'
import {
  InstallerRequirementsList,
  InstallerShell,
  InstallerSummaryCard,
  InstallerTaskList,
  type InstallerRequirement,
  type InstallerStep,
  type InstallerTask,
} from '@flipozo/admin-ui/installer'

const router = useRouter()
const toast = useToast()

const steps: InstallerStep[] = [
  { id: 1, title: 'Requirements', description: 'Runtime & folder permissions' },
  { id: 2, title: 'Database', description: 'Connection & credentials' },
  { id: 3, title: 'Application', description: 'Workspace & admin account' },
  { id: 4, title: 'Install', description: 'Migrations & final setup' },
]

const initialRequirements = (): InstallerRequirement[] => [
  {
    id: 'runtime',
    label: 'Node.js >= 22.0 & PHP >= 8.3',
    detail: 'Detected v22.12.0 / 8.3.14',
    status: 'passed',
  },
  {
    id: 'ext-pdo',
    label: 'PDO & OpenSSL Extensions',
    detail: 'Enabled and verified',
    status: 'passed',
  },
  {
    id: 'env-file',
    label: 'Environment Config (.env)',
    detail: 'Writable (0644)',
    status: 'passed',
  },
  {
    id: 'storage',
    label: 'Storage & Cache Directories',
    detail: 'Writable (storage/, bootstrap/cache/)',
    status: 'passed',
  },
  {
    id: 'queue',
    label: 'Background Queue Worker',
    detail: 'Optional for local preview',
    status: 'warning',
  },
]

const initialTasks = (): InstallerTask[] => [
  { id: 'env', label: 'Write environment configuration', status: 'pending', duration: '0.2s' },
  { id: 'migrate', label: 'Run database schema migrations', status: 'pending', duration: '1.4s' },
  {
    id: 'seed',
    label: 'Seed roles, permissions, and sample records',
    status: 'pending',
    duration: '0.9s',
  },
  {
    id: 'admin',
    label: 'Create primary administrator account',
    status: 'pending',
    duration: '0.3s',
  },
  { id: 'cache', label: 'Warm route & configuration caches', status: 'pending', duration: '0.4s' },
]

const currentStep = ref(1)
const checkingRequirements = ref(false)
const testingConnection = ref(false)
const connectionVerified = ref(false)
const installing = ref(false)
const installCompleted = ref(false)
const installError = ref<string | null>(null)

const requirements = ref<InstallerRequirement[]>(initialRequirements())
const installTasks = ref<InstallerTask[]>(initialTasks())

const dbDriver = ref('postgres')
const dbHost = ref('127.0.0.1')
const dbPort = ref('5432')
const dbName = ref('acme_admin')
const dbUser = ref('postgres')
const dbPassword = ref('')

const appName = ref('Acme Admin')
const appUrl = ref('https://admin.example.com')
const adminEmail = ref('admin@example.com')
const adminPassword = ref('super-secret-pass')
const seedDemoData = ref(true)
const enableTelemetry = ref(false)

let installTimer: ReturnType<typeof setInterval> | undefined
let connectionTimer: ReturnType<typeof setTimeout> | undefined
let requirementsTimer: ReturnType<typeof setTimeout> | undefined

function invalidateConnection() {
  clearTimeout(connectionTimer)
  testingConnection.value = false
  connectionVerified.value = false
}

watch([dbDriver, dbHost, dbPort, dbName, dbUser, dbPassword], invalidateConnection)

onBeforeUnmount(() => {
  clearTimeout(connectionTimer)
  clearTimeout(requirementsTimer)
  if (installTimer) clearInterval(installTimer)
})

const installProgress = computed(() => {
  const completed = installTasks.value.filter((t) => t.status === 'completed').length
  return Math.round((completed / installTasks.value.length) * 100)
})

const overallProgress = computed(() => {
  if (currentStep.value === 4) return Math.max(75, Math.round(75 + installProgress.value * 0.25))
  return currentStep.value * 25
})

function recheckRequirements() {
  checkingRequirements.value = true
  requirementsTimer = setTimeout(() => {
    checkingRequirements.value = false
    toast.success('Environment re-checked', 'All required extensions and permissions are ready.')
  }, 400)
}

function testDatabaseConnection() {
  if (!dbHost.value.trim() || !dbName.value.trim()) {
    toast.error('Missing database details', 'Provide a host and database name before testing.')
    return
  }
  testingConnection.value = true
  connectionTimer = setTimeout(() => {
    testingConnection.value = false
    connectionVerified.value = true
    toast.success(
      'Connection successful',
      `Connected to ${dbDriver.value} at ${dbHost.value}:${dbPort.value}.`,
    )
  }, 450)
}

function resetWizard() {
  if (installTimer) {
    clearInterval(installTimer)
    installTimer = undefined
  }
  currentStep.value = 1
  installing.value = false
  installCompleted.value = false
  installError.value = null
  invalidateConnection()
  clearTimeout(requirementsTimer)
  checkingRequirements.value = false
  requirements.value = initialRequirements()
  installTasks.value = initialTasks()
}

function startInstallation() {
  if (installing.value) return
  currentStep.value = 4
  installing.value = true
  installCompleted.value = false
  installError.value = null
  installTasks.value = initialTasks().map((task, idx) => ({
    ...task,
    status: idx === 0 ? 'running' : 'pending',
  }))

  let index = 0
  installTimer = setInterval(() => {
    const current = installTasks.value[index]
    if (current) current.status = 'completed'
    index += 1

    const next = installTasks.value[index]
    if (next) {
      next.status = 'running'
    } else {
      if (installTimer) {
        clearInterval(installTimer)
        installTimer = undefined
      }
      installing.value = false
      installCompleted.value = true
      toast.success('Installation complete', `${appName.value} has been installed and configured.`)
    }
  }, 450)
}
</script>

<template>
  <InstallerShell
    v-model:current-step="currentStep"
    title="Script Installer"
    :steps="steps"
    :progress="overallProgress"
    :busy="installing"
  >
    <template #actions>
      <Button variant="outline" :disabled="installing" @click="resetWizard">Reset</Button>
      <Button :loading="installing" @click="startInstallation">
        {{ installCompleted ? 'Run demo again' : 'Run demo without checks' }}
      </Button>
    </template>

    <template v-if="currentStep === 1">
      <CardHeader>
        <CardTitle>System Requirements</CardTitle>
        <CardDescription>
          Verify server extensions, runtime versions, and writable paths.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <InstallerRequirementsList
          :items="requirements"
          :loading="checkingRequirements"
          @recheck="recheckRequirements"
        />
      </CardContent>
    </template>

    <template v-else-if="currentStep === 2">
      <CardHeader>
        <CardTitle>Database Configuration</CardTitle>
        <CardDescription>
          This demo allows you to continue without testing. Verify the connection before a real
          installation.
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <FormField v-slot="{ id }" label="Driver" required>
            <Select v-model="dbDriver">
              <SelectTrigger :id="id">
                <SelectValue placeholder="Select driver" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="postgres">PostgreSQL</SelectItem>
                <SelectItem value="mysql">MySQL / MariaDB</SelectItem>
                <SelectItem value="sqlite">SQLite</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <FormField v-slot="{ id }" label="Database Name" required>
            <Input :id="id" v-model="dbName" placeholder="acme_admin" />
          </FormField>
          <FormField v-slot="{ id }" label="Host" required>
            <Input :id="id" v-model="dbHost" placeholder="127.0.0.1" />
          </FormField>
          <FormField v-slot="{ id }" label="Port" required>
            <Input :id="id" v-model="dbPort" placeholder="5432" />
          </FormField>
          <FormField v-slot="{ id }" label="Username" required>
            <Input :id="id" v-model="dbUser" placeholder="postgres" />
          </FormField>
          <FormField v-slot="{ id }" label="Password">
            <Input :id="id" v-model="dbPassword" type="password" placeholder="Optional" />
          </FormField>
        </div>
      </CardContent>
    </template>

    <template v-else-if="currentStep === 3">
      <CardHeader>
        <CardTitle>Application &amp; Admin Account</CardTitle>
        <CardDescription
          >Set workspace metadata and create the initial administrator.</CardDescription
        >
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <FormField v-slot="{ id }" label="Application Name" required>
            <Input :id="id" v-model="appName" placeholder="Acme Admin" />
          </FormField>
          <FormField v-slot="{ id }" label="Application URL" required>
            <Input :id="id" v-model="appUrl" placeholder="https://admin.example.com" />
          </FormField>
          <FormField v-slot="{ id }" label="Admin Email" required>
            <Input
              :id="id"
              v-model="adminEmail"
              type="email"
              autocomplete="username"
              :spellcheck="false"
              placeholder="admin@example.com"
            />
          </FormField>
          <FormField v-slot="{ id }" label="Admin Password" required>
            <Input :id="id" v-model="adminPassword" type="password" autocomplete="new-password" />
          </FormField>
        </div>

        <div class="space-y-3 pt-2">
          <div
            class="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5"
          >
            <div>
              <p class="text-sm font-medium text-foreground">Seed Demo Data</p>
              <p class="text-xs text-muted-foreground">
                Populate sample users, orders, and analytics metrics.
              </p>
            </div>
            <Switch v-model="seedDemoData" aria-label="Seed Demo Data" />
          </div>
          <div
            class="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5"
          >
            <div>
              <p class="text-sm font-medium text-foreground">Anonymous Diagnostics</p>
              <p class="text-xs text-muted-foreground">Send anonymized installer error reports.</p>
            </div>
            <Switch v-model="enableTelemetry" aria-label="Anonymous Diagnostics" />
          </div>
        </div>
      </CardContent>
    </template>

    <template v-else>
      <CardHeader>
        <div class="flex items-center justify-between gap-2">
          <div>
            <CardTitle>Installation Progress</CardTitle>
            <CardDescription>Executing setup tasks for {{ appName }}.</CardDescription>
          </div>
          <StatusBadge
            :status="installCompleted ? 'completed' : installing ? 'processing' : 'pending'"
          />
        </div>
      </CardHeader>
      <CardContent>
        <InstallerTaskList
          :tasks="installTasks"
          :progress="installProgress"
          :error="installError"
        />
      </CardContent>
    </template>

    <template #footer>
      <template v-if="currentStep === 1">
        <div />
        <Button @click="currentStep = 2">Continue to Database</Button>
      </template>

      <template v-else-if="currentStep === 2">
        <div class="flex items-center gap-2">
          <Button variant="outline" @click="currentStep = 1">Back</Button>
          <Button variant="outline" :loading="testingConnection" @click="testDatabaseConnection">
            Test Connection
          </Button>
          <Badge v-if="connectionVerified" variant="outline">Verified</Badge>
        </div>
        <Button @click="currentStep = 3">Continue to Application</Button>
      </template>

      <template v-else-if="currentStep === 3">
        <Button variant="outline" @click="currentStep = 2">Back</Button>
        <Button @click="startInstallation">Install Now</Button>
      </template>

      <template v-else>
        <Button variant="outline" :disabled="installing" @click="currentStep = 3">Back</Button>
        <div class="flex items-center gap-2">
          <Button v-if="installCompleted" variant="outline" @click="router.push('/')">
            Open Dashboard
          </Button>
          <Button :loading="installing" @click="startInstallation">
            {{ installCompleted ? 'Run Again' : 'Start Install' }}
          </Button>
        </div>
      </template>
    </template>

    <template #summary>
      <InstallerSummaryCard
        title="Deployment Summary"
        description="Current installer configuration snapshot."
      >
        <div class="flex items-start gap-3">
          <Server class="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div class="min-w-0">
            <p class="font-medium text-foreground">{{ appName }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ appUrl }}</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <Database class="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div class="min-w-0">
            <p class="font-medium text-foreground">{{ dbDriver }} · {{ dbName }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ dbHost }}:{{ dbPort }}</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <ShieldCheck class="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div class="min-w-0">
            <p class="font-medium text-foreground">Administrator</p>
            <p class="truncate text-xs text-muted-foreground">{{ adminEmail }}</p>
          </div>
        </div>
      </InstallerSummaryCard>
    </template>
  </InstallerShell>
</template>
