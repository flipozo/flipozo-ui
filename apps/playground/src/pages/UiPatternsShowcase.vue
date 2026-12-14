<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  AlertCircle,
  ChevronDown,
  Download,
  Info,
  Loader2,
  MoreVertical,
  Plus,
  Send,
  Settings,
  Trash2,
} from '@lucide/vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Carousel,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  PageHeader,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@flipozo/admin-ui'

const route = useRoute()
const toast = useToast()

const section = computed(() => String(route.params.section || 'accordion'))

const titleMap: Record<string, string> = {
  accordion: 'Accordion',
  alerts: 'Alerts',
  badges: 'Badges',
  buttons: 'Buttons',
  carousel: 'Carousel',
  collapse: 'Collapse',
  dropdowns: 'Dropdowns',
  footer: 'Footer',
  'list-groups': 'List Groups',
  modals: 'Modals',
  navbar: 'Navbar',
  offcanvas: 'Offcanvas',
  'pagination-breadcrumbs': 'Pagination & Breadcrumbs',
  progress: 'Progress',
  spinners: 'Spinners',
  'tabs-pills': 'Tabs & Pills',
  toasts: 'Toasts',
  'tooltips-popovers': 'Tooltips & Popovers',
  typography: 'Typography',
}

const pageTitle = computed(() => titleMap[section.value] ?? 'User interface')

const collapseOpen = ref(false)

const moreActionsOpen = ref(false)
const moreActionsOpenedByHover = ref(false)
let moreActionsTimer: ReturnType<typeof setTimeout> | null = null

function openMoreActions() {
  if (moreActionsTimer) {
    clearTimeout(moreActionsTimer)
    moreActionsTimer = null
  }
  moreActionsOpenedByHover.value = true
  moreActionsOpen.value = true
}

function closeMoreActions() {
  if (moreActionsTimer) clearTimeout(moreActionsTimer)
  moreActionsTimer = setTimeout(() => {
    moreActionsOpen.value = false
  }, 120)
}

onBeforeUnmount(() => {
  if (moreActionsTimer) clearTimeout(moreActionsTimer)
})
const dialogOpen = ref(false)
const drawerDirections = ['right', 'left', 'top', 'bottom'] as const
const drawerOpen = ref<Record<(typeof drawerDirections)[number], boolean>>({
  right: false,
  left: false,
  top: false,
  bottom: false,
})
const page = ref(1)
const slides = [
  {
    id: '1',
    title: 'Slide 1 — Unified Design Tokens',
    body: 'Consistent color, spacing, and radius tokens.',
  },
  {
    id: '2',
    title: 'Slide 2 — Accessible Primitives',
    body: 'Built on Reka UI with keyboard navigation and ARIA.',
  },
  {
    id: '3',
    title: 'Slide 3 — Data Tables & Charts',
    body: 'Server/client DataTable and Unovis charts included.',
  },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="pageTitle" />

    <!-- Accordion -->
    <Card v-if="section === 'accordion'" class="max-w-2xl">
      <h2 class="sr-only">Frequently asked questions</h2>
      <CardContent class="pt-6">
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1">
            <AccordionTrigger>What is @flipozo/admin-ui?</AccordionTrigger>
            <AccordionContent>
              A backend-independent Vue 3 + Reka UI + Tailwind CSS v4 admin design system.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Does it support dark mode?</AccordionTrigger>
            <AccordionContent>
              This design system is intentionally light-only for consistent visual density.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>

    <!-- Alerts -->
    <div v-else-if="section === 'alerts'" class="grid gap-4 md:grid-cols-2">
      <div class="flex items-start gap-3 rounded-lg border border-border bg-card p-4 text-sm">
        <Info class="mt-0.5 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
        <div>
          <p class="font-medium text-title">Informational Notice</p>
          <p class="text-muted-foreground">Your workspace configuration is up to date.</p>
        </div>
      </div>
      <div
        class="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
        <div>
          <p class="font-medium text-destructive">Action Required</p>
          <p class="text-foreground">Please review your pending webhook retry queue.</p>
        </div>
      </div>
    </div>

    <!-- Badges -->
    <div v-else-if="section === 'badges'" class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Default (radius="md")</CardTitle></CardHeader>
        <CardContent class="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="info">Info</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>radius="full"</CardTitle></CardHeader>
        <CardContent class="flex flex-wrap gap-2">
          <Badge radius="full">Default</Badge>
          <Badge variant="outline" radius="full">Outline</Badge>
          <Badge variant="success" radius="full">Success</Badge>
          <Badge variant="warning" radius="full">Warning</Badge>
          <Badge variant="destructive" radius="full">Destructive</Badge>
          <Badge variant="info" radius="full">Info</Badge>
        </CardContent>
      </Card>
    </div>

    <!-- Buttons -->
    <div v-else-if="section === 'buttons'" class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Button Variants</CardTitle></CardHeader>
        <CardContent class="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button shortcut="⌘S">Save</Button>
          <Button :loading="true">Loading</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Button Variants with Icon</CardTitle></CardHeader>
        <CardContent class="flex flex-wrap items-center gap-3">
          <Button>
            <Plus class="h-4 w-4" aria-hidden="true" />
            Primary
          </Button>
          <Button variant="secondary">
            <Settings class="h-4 w-4" aria-hidden="true" />
            Secondary
          </Button>
          <Button variant="outline">
            <Download class="h-4 w-4" aria-hidden="true" />
            Outline
          </Button>
          <Button variant="ghost">
            <Send class="h-4 w-4" aria-hidden="true" />
            Ghost
          </Button>
          <Button variant="destructive">
            <Trash2 class="h-4 w-4" aria-hidden="true" />
            Destructive
          </Button>
          <Button variant="outline" size="icon" aria-label="Settings">
            <Settings class="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button size="icon" aria-label="Add">
            <Plus class="h-4 w-4" aria-hidden="true" />
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Dropdown &amp; More Actions</CardTitle></CardHeader>
        <CardContent class="flex flex-wrap items-center gap-2">
          <DropdownMenu v-model:open="moreActionsOpen" :modal="false">
            <DropdownMenuTrigger>
              <Button
                variant="outline"
                class="hover:bg-[#f5f6f7]"
                @mouseenter="openMoreActions"
                @mouseleave="closeMoreActions"
                @keydown="moreActionsOpenedByHover = false"
              >
                More actions
                <ChevronDown
                  :class="[
                    'h-4 w-4 text-muted-foreground transition-transform duration-200',
                    moreActionsOpen && 'rotate-180',
                  ]"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              :side-offset="4"
              class="flex min-w-[170px] flex-col gap-0.5 rounded-lg border border-border bg-popover p-1.5"
              @mouseenter="openMoreActions"
              @mouseleave="closeMoreActions"
              @close-auto-focus="
                (e: Event) => {
                  if (moreActionsOpenedByHover) e.preventDefault()
                }
              "
            >
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="
                  () => {
                    moreActionsOpen = false
                    toast.info('List refreshed')
                  }
                "
              >
                Refresh list
              </DropdownMenuItem>
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="
                  () => {
                    moreActionsOpen = false
                    toast.info('Export queued', 'CSV is being prepared.')
                  }
                "
              >
                Export CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu :modal="false">
            <DropdownMenuTrigger>
              <Button>
                Actions
                <ChevronDown class="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              :side-offset="4"
              class="flex min-w-[170px] flex-col gap-0.5 rounded-lg border border-border bg-popover p-1.5"
            >
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="toast.info('Export CSV clicked')"
              >
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="toast.info('Print clicked')"
              >
                Print
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu :modal="false">
            <DropdownMenuTrigger>
              <Button
                variant="outline"
                size="icon"
                class="hover:bg-[#f5f6f7]"
                aria-label="More actions"
              >
                <MoreVertical class="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              :side-offset="4"
              class="flex min-w-[170px] flex-col gap-0.5 rounded-lg border border-border bg-popover p-1.5"
            >
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="toast.info('View details clicked')"
              >
                View details
              </DropdownMenuItem>
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="toast.info('Download clicked')"
              >
                Download
              </DropdownMenuItem>
              <DropdownMenuItem
                class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
                @select="toast.info('Archive clicked')"
              >
                Archive
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>
    </div>

    <!-- Carousel -->
    <Card v-else-if="section === 'carousel'" class="max-w-2xl">
      <CardContent class="pt-6">
        <Carousel :items="slides">
          <template #default="{ item }">
            <div class="rounded-lg border border-border bg-background p-8 text-center">
              <p class="text-base font-semibold text-title">
                {{ (item as (typeof slides)[number]).title }}
              </p>
              <p class="mt-1 text-sm text-muted-foreground">
                {{ (item as (typeof slides)[number]).body }}
              </p>
            </div>
          </template>
        </Carousel>
      </CardContent>
    </Card>

    <!-- Collapse -->
    <Card v-else-if="section === 'collapse'" class="max-w-xl">
      <CardContent class="pt-6">
        <Collapsible v-model:open="collapseOpen" class="space-y-2">
          <CollapsibleTrigger as-child>
            <Button variant="outline">{{ collapseOpen ? 'Hide Details' : 'Show Details' }}</Button>
          </CollapsibleTrigger>
          <CollapsibleContent
            class="rounded-lg border border-border bg-background p-4 text-sm text-foreground"
          >
            Collapsible content toggled via Reka UI Collapsible primitive.
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>

    <!-- Dropdowns -->
    <Card v-else-if="section === 'dropdowns'">
      <CardContent class="pt-6">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline">Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem @select="toast.info('Edit selected')">Edit</DropdownMenuItem>
            <DropdownMenuItem @select="toast.info('Duplicate selected')"
              >Duplicate</DropdownMenuItem
            >
            <DropdownMenuItem @select="toast.info('Archive selected')">Archive</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardContent>
    </Card>

    <!-- Footer -->
    <Card v-else-if="section === 'footer'">
      <CardHeader>
        <CardTitle>Footer Pattern</CardTitle>
        <CardDescription>Compact single-row footer aligned with surface borders.</CardDescription>
      </CardHeader>
      <CardContent>
        <footer
          class="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted-foreground"
        >
          <span>© 2026 Acme Admin</span>
          <div class="flex gap-4">
            <a href="#" class="hover:text-foreground">Privacy</a>
            <a href="#" class="hover:text-foreground">Terms</a>
            <a href="#" class="hover:text-foreground">Support</a>
          </div>
        </footer>
      </CardContent>
    </Card>

    <!-- List Groups -->
    <Card v-else-if="section === 'list-groups'" class="max-w-lg">
      <CardContent class="pt-6">
        <ul class="divide-y divide-border rounded-lg border border-border">
          <li class="flex items-center justify-between px-4 py-3 text-sm">
            <span class="font-medium text-foreground">API Webhooks</span>
            <Badge variant="success">Active</Badge>
          </li>
          <li class="flex items-center justify-between px-4 py-3 text-sm">
            <span class="font-medium text-foreground">Audit Exports</span>
            <Badge variant="info">Scheduled</Badge>
          </li>
          <li class="flex items-center justify-between px-4 py-3 text-sm">
            <span class="font-medium text-foreground">Legacy Sync</span>
            <Badge variant="outline">Paused</Badge>
          </li>
        </ul>
      </CardContent>
    </Card>

    <!-- Modals -->
    <Card v-else-if="section === 'modals'">
      <CardContent class="pt-6">
        <Dialog v-model:open="dialogOpen">
          <DialogTrigger as-child>
            <Button>Open Dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dialog Title</DialogTitle>
              <DialogDescription>This modal uses the shared Dialog primitive.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
              <Button @click="dialogOpen = false">Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>

    <!-- Navbar -->
    <Card v-else-if="section === 'navbar'">
      <CardContent class="pt-6">
        <nav
          class="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-2.5"
        >
          <span class="text-sm font-semibold text-title">Acme Brand</span>
          <div class="flex items-center gap-4 text-sm">
            <a href="#" class="font-medium text-foreground">Overview</a>
            <a href="#" class="text-muted-foreground hover:text-foreground">Reports</a>
            <a href="#" class="text-muted-foreground hover:text-foreground">Settings</a>
          </div>
          <Button size="sm">Action</Button>
        </nav>
      </CardContent>
    </Card>

    <!-- Offcanvas -->
    <Card v-else-if="section === 'offcanvas'">
      <CardHeader>
        <CardTitle>Offcanvas Drawer</CardTitle>
        <CardDescription>Built with the reusable Drawer primitive (Reka UI).</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-wrap items-center gap-2">
        <Drawer
          v-for="dir in drawerDirections"
          :key="dir"
          v-model:open="drawerOpen[dir]"
          :direction="dir"
        >
          <DrawerTrigger>
            <Button variant="outline" class="capitalize">Open {{ dir }}</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <h2 class="text-base font-semibold text-title">Offcanvas Panel</h2>
              <p class="text-sm text-muted-foreground">
                Slide-over panel opened from the {{ dir }}.
              </p>
            </DrawerHeader>
            <p class="text-sm text-foreground">Place secondary filters, forms, or details here.</p>
            <div class="mt-auto flex justify-end pt-4">
              <Button variant="outline" @click="drawerOpen[dir] = false">Close</Button>
            </div>
          </DrawerContent>
        </Drawer>
      </CardContent>
    </Card>

    <!-- Pagination & Breadcrumbs -->
    <Card v-else-if="section === 'pagination-breadcrumbs'" class="space-y-6">
      <CardContent class="space-y-6 pt-6">
        <Breadcrumbs
          :items="[
            { label: 'Home', href: '/' },
            { label: 'User interface', href: '/ui/accordion' },
            { label: 'Pagination & Breadcrumbs' },
          ]"
        />
        <Pagination v-model:page="page" :total="120" :items-per-page="10" />
      </CardContent>
    </Card>

    <!-- Progress -->
    <Card v-else-if="section === 'progress'" class="max-w-xl">
      <CardContent class="space-y-4 pt-6">
        <Progress :model-value="25" />
        <Progress :model-value="60" />
        <Progress :model-value="90" />
      </CardContent>
    </Card>

    <!-- Spinners -->
    <Card v-else-if="section === 'spinners'">
      <CardContent class="flex flex-wrap items-center gap-6 pt-6">
        <Loader2 class="h-5 w-5 animate-spin text-foreground" aria-label="Loading" />
        <Loader2 class="h-7 w-7 animate-spin text-primary" aria-label="Loading" />
        <div class="w-48 space-y-2">
          <Skeleton class="h-4 w-3/4" />
          <Skeleton class="h-4 w-1/2" />
        </div>
      </CardContent>
    </Card>

    <!-- Tabs & Pills -->
    <Card v-else-if="section === 'tabs-pills'" class="max-w-xl">
      <CardContent class="pt-6">
        <Tabs default-value="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" class="pt-3 text-sm text-foreground"
            >Overview tab content.</TabsContent
          >
          <TabsContent value="activity" class="pt-3 text-sm text-foreground"
            >Activity tab content.</TabsContent
          >
          <TabsContent value="settings" class="pt-3 text-sm text-foreground"
            >Settings tab content.</TabsContent
          >
        </Tabs>
      </CardContent>
    </Card>

    <!-- Toasts -->
    <Card v-else-if="section === 'toasts'">
      <CardContent class="flex flex-wrap gap-2 pt-6">
        <Button @click="toast.success('Changes saved')">Success Toast</Button>
        <Button variant="outline" @click="toast.info('Background job queued')">Info Toast</Button>
        <Button variant="destructive" @click="toast.error('Failed to connect to server')"
          >Error Toast</Button
        >
      </CardContent>
    </Card>

    <!-- Tooltips & Popovers -->
    <Card v-else-if="section === 'tooltips-popovers'">
      <CardContent class="flex flex-wrap items-center gap-4 pt-6">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="outline">Hover for Tooltip</Button>
          </TooltipTrigger>
          <TooltipContent>Helpful contextual hint</TooltipContent>
        </Tooltip>

        <Popover>
          <PopoverTrigger as-child>
            <Button variant="outline">Click for Popover</Button>
          </PopoverTrigger>
          <PopoverContent class="w-64 text-sm">
            <p class="font-medium text-title">Popover Title</p>
            <p class="mt-1 text-muted-foreground">
              Lightweight floating content anchored to the trigger.
            </p>
          </PopoverContent>
        </Popover>
      </CardContent>
    </Card>

    <!-- Typography -->
    <Card v-else class="max-w-2xl">
      <CardContent class="space-y-4 pt-6">
        <h1 class="text-2xl font-semibold text-title">Heading 1 — 24px Semibold</h1>
        <h2 class="text-xl font-semibold text-title">Heading 2 — 20px Semibold</h2>
        <h3 class="text-base font-semibold text-title">Heading 3 — 16px Semibold</h3>
        <p class="text-sm text-foreground">
          Body text uses Inter with foreground token (#2f3448) and 0.02em letter spacing.
        </p>
        <p class="text-sm text-muted-foreground">
          Muted helper text uses the muted-foreground token (#565865).
        </p>
      </CardContent>
    </Card>
  </div>
</template>
