<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  CheckCircle2,
  Circle,
  Database,
  FolderCheck,
  Loader2,
  Server,
  ShieldCheck,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/composables/useToast'
import { FormField, PageHeader, StatusBadge } from '@/components/admin'

export interface InstallerRequirement {
  id: string
  label: string
  detail: string
  status: 'passed' | 'warning'
}

export interface InstallerTask {
  id: string
  label: string
  status: 'pending' | 'running' | 'completed'
  duration: string
}

export interface InstallerConfig {
  dbDriver: string
  dbHost: string
  dbPort: string
  dbName: string
  dbUser: string
  appName: string
  appUrl: string
  adminEmail: string
  seedDemoData: boolean
  enableTelemetry: boolean
}

const props = withDefaults(
  defineProps<{
    title?: string
    defaultAppName?: string
    finishLabel?: string
    initialRequirements?: InstallerRequirement[]
    initialTasks?: InstallerTask[]
  }>(),
  {
    title: 'Script Installer',
    defaultAppName: 'Acme Admin',
    finishLabel: 'Open Dashboard',
    initialRequirements: () => [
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
    ],
    initialTasks: () => [
      { id: 'env', label: 'Write environment configuration', status: 'pending', duration: '0.2s' },
      {
        id: 'migrate',
        label: 'Run database schema migrations',
        status: 'pending',
        duration: '1.4s',
      },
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
      {
        id: 'cache',
        label: 'Warm route & configuration caches',
        status: 'pending',
        duration: '0.4s',
      },
    ],
  },
)

const emit = defineEmits<{
  complete: [config: InstallerConfig]
  finish: []
}>()

const toast = useToast()

const steps = [
  { id: 1, title: 'Requirements', description: 'Runtime & folder permissions' },
  { id: 2, title: 'Database', description: 'Connection & credentials' },
  { id: 3, title: 'Application', description: 'Workspace & admin account' },
  { id: 4, title: 'Install', description: 'Migrations & final setup' },
] as const

const currentStep = ref(1)
const checkingRequirements = ref(false)
const testingConnection = ref(false)
const connectionVerified = ref(false)
const installing = ref(false)
const installCompleted = ref(false)

const requirements = ref<InstallerRequirement[]>(props.initialRequirements.map((r) => ({ ...r })))
const installTasks = ref<InstallerTask[]>(props.initialTasks.map((t) => ({ ...t })))

const dbDriver = ref('postgres')
const dbHost = ref('127.0.0.1')
const dbPort = ref('5432')
const dbName = ref('acme_admin')
const dbUser = ref('postgres')
const dbPassword = ref('')

const appName = ref(props.defaultAppName)
const appUrl = ref('https://admin.example.com')
const adminEmail = ref('admin@example.com')
const adminPassword = ref('super-secret-pass')
const seedDemoData = ref(true)
const enableTelemetry = ref(false)

let installTimer: ReturnType<typeof setInterval> | undefined

onBeforeUnmount(() => {
  if (installTimer) clearInterval(installTimer)
})

const installProgress = computed(() => {
  const completed = installTasks.value.filter((t) => t.status === 'completed').length
  return Math.round((completed / installTasks.value.length) * 100)
})

const overallProgress = computed(() => {
  if (installCompleted.value) return 100
  if (currentStep.value === 4) return Math.max(75, Math.round(75 + installProgress.value * 0.25))
  return currentStep.value * 25
})

function recheckRequirements() {
  checkingRequirements.value = true
  setTimeout(() => {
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
  setTimeout(() => {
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
  connectionVerified.value = false
  installTasks.value = installTasks.value.map((task) => ({ ...task, status: 'pending' }))
}

function startInstallation() {
  if (installing.value) return
  currentStep.value = 4
  installing.value = true
  installCompleted.value = false
  installTasks.value = installTasks.value.map((task, idx) => ({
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
      emit('complete', {
        dbDriver: dbDriver.value,
        dbHost: dbHost.value,
        dbPort: dbPort.value,
        dbName: dbName.value,
        dbUser: dbUser.value,
        appName: appName.value,
        appUrl: appUrl.value,
        adminEmail: adminEmail.value,
        seedDemoData: seedDemoData.value,
        enableTelemetry: enableTelemetry.value,
      })
    }
  }, 450)
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="title">
      <template #actions>
        <Button variant="outline" :disabled="installing" @click="resetWizard">Reset</Button>
        <Button :loading="installing" @click="startInstallation">
          {{ installCompleted ? 'Re-run Installer' : 'Run Installer' }}
        </Button>
      </template>
    </PageHeader>

    <Card>
      <CardHeader class="pb-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Setup Wizard</CardTitle>
            <CardDescription>
              Step {{ currentStep }} of {{ steps.length }} —
              {{ steps[currentStep - 1]?.description }}
            </CardDescription>
          </div>
          <Badge :variant="installCompleted ? 'default' : 'outline'" class="tabular-nums">
            {{ overallProgress }}% Complete
          </Badge>
        </div>
      </CardHeader>
      <CardContent class="space-y-4">
        <Progress :model-value="overallProgress" />
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            v-for="step in steps"
            :key="step.id"
            type="button"
            class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-colors"
            :class="
              currentStep === step.id
                ? 'border-primary bg-muted/50 text-foreground'
                : 'border-border bg-card text-muted-foreground hover:bg-muted/30 hover:text-foreground'
            "
            @click="!installing && (currentStep = step.id)"
          >
            <span
              class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
              :class="
                currentStep === step.id || installCompleted
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              "
            >
              {{ step.id }}
            </span>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-title">{{ step.title }}</p>
              <p class="truncate text-xs text-muted-foreground">{{ step.description }}</p>
            </div>
          </button>
        </div>
      </CardContent>
    </Card>

    <div class="grid gap-6 lg:grid-cols-3">
      <Card class="lg:col-span-2">
        <template v-if="currentStep === 1">
          <CardHeader>
            <div class="flex items-center justify-between gap-2">
              <div>
                <CardTitle>System Requirements</CardTitle>
                <CardDescription
                  >Verify server extensions, runtime versions, and writable paths.</CardDescription
                >
              </div>
              <Button
                variant="outline"
                size="sm"
                :loading="checkingRequirements"
                @click="recheckRequirements"
              >
                Re-check
              </Button>
            </div>
          </CardHeader>
          <CardContent class="space-y-3">
            <div
              v-for="req in requirements"
              :key="req.id"
              class="flex items-center justify-between gap-3 rounded-lg border border-border px-3.5 py-2.5"
            >
              <div class="flex min-w-0 items-center gap-3">
                <FolderCheck class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div class="min-w-0">
                  <p class="text-sm font-medium text-foreground">{{ req.label }}</p>
                  <p class="text-xs text-muted-foreground">{{ req.detail }}</p>
                </div>
              </div>
              <StatusBadge :status="req.status === 'passed' ? 'active' : 'pending'" />
            </div>
          </CardContent>
          <CardFooter class="justify-end border-t border-border pt-4">
            <Button @click="currentStep = 2">Continue to Database</Button>
          </CardFooter>
        </template>

        <template v-else-if="currentStep === 2">
          <CardHeader>
            <CardTitle>Database Configuration</CardTitle>
            <CardDescription
              >Configure the primary database connection used during schema
              migration.</CardDescription
            >
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField label="Driver" required>
                <Select v-model="dbDriver">
                  <SelectTrigger>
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
          <CardFooter class="flex-wrap justify-between gap-2 border-t border-border pt-4">
            <div class="flex items-center gap-2">
              <Button variant="outline" @click="currentStep = 1">Back</Button>
              <Button
                variant="outline"
                :loading="testingConnection"
                @click="testDatabaseConnection"
              >
                Test Connection
              </Button>
              <Badge v-if="connectionVerified" variant="outline">Verified</Badge>
            </div>
            <Button @click="currentStep = 3">Continue to Application</Button>
          </CardFooter>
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
                <Input
                  :id="id"
                  v-model="adminPassword"
                  type="password"
                  autocomplete="new-password"
                />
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
                  <p class="text-xs text-muted-foreground">
                    Send anonymized installer error reports.
                  </p>
                </div>
                <Switch v-model="enableTelemetry" aria-label="Anonymous Diagnostics" />
              </div>
            </div>
          </CardContent>
          <CardFooter class="justify-between border-t border-border pt-4">
            <Button variant="outline" @click="currentStep = 2">Back</Button>
            <Button @click="startInstallation">Install Now</Button>
          </CardFooter>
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
          <CardContent class="space-y-4">
            <Progress :model-value="installProgress" />
            <div class="space-y-2">
              <div
                v-for="task in installTasks"
                :key="task.id"
                class="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <CheckCircle2
                    v-if="task.status === 'completed'"
                    class="h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <Loader2
                    v-else-if="task.status === 'running'"
                    class="h-4 w-4 shrink-0 animate-spin text-foreground"
                    aria-hidden="true"
                  />
                  <Circle
                    v-else
                    class="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span class="truncate text-sm font-medium text-foreground">{{ task.label }}</span>
                </div>
                <span class="text-xs text-muted-foreground tabular-nums">{{ task.duration }}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter class="justify-between border-t border-border pt-4">
            <Button variant="outline" :disabled="installing" @click="currentStep = 3">Back</Button>
            <div class="flex items-center gap-2">
              <Button v-if="installCompleted" variant="outline" @click="emit('finish')">
                {{ finishLabel }}
              </Button>
              <Button :loading="installing" @click="startInstallation">
                {{ installCompleted ? 'Run Again' : 'Start Install' }}
              </Button>
            </div>
          </CardFooter>
        </template>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Deployment Summary</CardTitle>
          <CardDescription>Current installer configuration snapshot.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-4 text-sm">
          <div class="flex items-start gap-3">
            <Server class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div class="min-w-0">
              <p class="font-medium text-foreground">{{ appName }}</p>
              <p class="truncate text-xs text-muted-foreground">{{ appUrl }}</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <Database class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div class="min-w-0">
              <p class="font-medium text-foreground">{{ dbDriver }} · {{ dbName }}</p>
              <p class="truncate text-xs text-muted-foreground">{{ dbHost }}:{{ dbPort }}</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div class="min-w-0">
              <p class="font-medium text-foreground">Administrator</p>
              <p class="truncate text-xs text-muted-foreground">{{ adminEmail }}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
