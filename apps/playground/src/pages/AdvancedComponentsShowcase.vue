<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EntityCell,
  PageHeader,
  Rating,
  ThumbRating,
  type ThumbRatingValue,
  ScrollArea,
  Separator,
  SortableList,
  Tree,
  useToast,
} from '@flipozo/admin-ui'

const route = useRoute()
const toast = useToast()

const section = computed(() =>
  route.params.variant
    ? `timeline-${String(route.params.variant)}`
    : String(route.params.section || 'avatar'),
)

const titleMap: Record<string, string> = {
  avatar: 'Avatar',
  'block-ui': 'BlockUI',
  'drag-and-drop': 'Drag & Drop',
  'media-player': 'Media Player',
  'perfect-scrollbar': 'Perfect Scrollbar',
  ratings: 'Ratings',
  sweetalert2: 'SweetAlert2',
  'text-divider': 'Text Divider',
  'timeline-basic': 'Timeline — Basic',
  'timeline-fullscreen': 'Timeline — Fullscreen',
  tour: 'Tour',
  treeview: 'Treeview',
  miscellaneous: 'Miscellaneous',
}

const pageTitle = computed(() => titleMap[section.value] ?? 'Extended UI')

const blocked = ref(false)
const alertOpen = ref(false)
const outlineRating = ref(4)
const filledRating = ref(4)
const thumbRating = ref<ThumbRatingValue>(null)
const sortableItems = ref([
  { id: '1', label: 'Prioritize Q4 roadmap' },
  { id: '2', label: 'Audit billing webhooks' },
  { id: '3', label: 'Review onboarding copy' },
])

const treeItems = [
  {
    id: 'src',
    title: 'src',
    children: [
      { id: 'components', title: 'components' },
      { id: 'layouts', title: 'layouts' },
      { id: 'styles', title: 'styles' },
    ],
  },
  { id: 'pkg', title: 'package.json' },
]

const events = [
  {
    id: 'e1',
    title: 'Workspace created',
    time: '09:12 AM',
    detail: 'Initial configuration applied.',
  },
  {
    id: 'e2',
    title: 'Team members invited',
    time: '11:40 AM',
    detail: 'Sent 4 email invitations.',
  },
  {
    id: 'e3',
    title: 'First deployment succeeded',
    time: '02:18 PM',
    detail: 'Released v0.1.2 to production.',
  },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="pageTitle" />

    <!-- Avatar -->
    <Card v-if="section === 'avatar'">
      <CardContent class="flex flex-wrap items-center gap-4 pt-6">
        <Avatar name="Elena Vance" size="sm" />
        <Avatar name="Marcus Chen" size="md" />
        <Avatar name="Priya Patel" size="lg" />
      </CardContent>
    </Card>

    <!-- BlockUI -->
    <Card v-else-if="section === 'block-ui'" class="max-w-lg">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>Interactive Panel</CardTitle>
        <Button variant="outline" @click="blocked = !blocked">
          {{ blocked ? 'Unblock' : 'Block' }}
        </Button>
      </CardHeader>
      <CardContent class="relative">
        <p class="text-sm text-foreground">
          Sample panel content that can be blocked while an async action runs.
        </p>
        <div
          v-if="blocked"
          class="absolute inset-0 flex items-center justify-center rounded-lg bg-card/80 text-sm font-medium text-title"
        >
          Loading…
        </div>
      </CardContent>
    </Card>

    <!-- Drag & Drop -->
    <Card v-else-if="section === 'drag-and-drop'" class="max-w-md">
      <CardHeader><CardTitle>Reorderable List</CardTitle></CardHeader>
      <CardContent>
        <SortableList v-model="sortableItems" />
      </CardContent>
    </Card>

    <!-- Media Player -->
    <Card v-else-if="section === 'media-player'" class="max-w-xl">
      <CardHeader><CardTitle>Audio Preview</CardTitle></CardHeader>
      <CardContent>
        <div
          class="rounded-lg border border-border bg-background p-4 text-sm text-muted-foreground"
        >
          Media player container ready for native &lt;audio&gt; / &lt;video&gt; elements.
        </div>
      </CardContent>
    </Card>

    <!-- Perfect Scrollbar -->
    <Card v-else-if="section === 'perfect-scrollbar'" class="max-w-md">
      <CardContent class="pt-6">
        <ScrollArea class="h-48 rounded-lg border border-border p-4">
          <div class="space-y-2 text-sm text-foreground">
            <p v-for="i in 20" :key="i">Scrollable item #{{ i }}</p>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>

    <!-- Ratings -->
    <div v-else-if="section === 'ratings'" class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader class="text-center"><CardTitle>Outline Empty State</CardTitle></CardHeader>
        <CardContent class="flex items-center justify-center gap-2">
          <Rating v-model="outlineRating" empty-style="outline" />
          <span class="text-sm text-muted-foreground">({{ outlineRating }})</span>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="text-center"><CardTitle>Filled Empty State</CardTitle></CardHeader>
        <CardContent class="flex items-center justify-center gap-2">
          <Rating v-model="filledRating" empty-style="filled" />
          <span class="text-sm text-muted-foreground">({{ filledRating }})</span>
        </CardContent>
      </Card>
      <Card class="md:col-span-2">
        <CardHeader><CardTitle>Rate with thumb buttons.</CardTitle></CardHeader>
        <CardContent class="flex items-center justify-center py-8">
          <ThumbRating v-model="thumbRating" />
        </CardContent>
      </Card>
    </div>

    <!-- SweetAlert2 -->
    <Card v-else-if="section === 'sweetalert2'">
      <CardContent class="pt-6">
        <Button variant="destructive" @click="alertOpen = true">Trigger Confirmation</Button>
        <AlertDialog v-model:open="alertOpen">
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription
                >This confirmation dialog replaces SweetAlert2 with Reka UI
                AlertDialog.</AlertDialogDescription
              >
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction @click="toast.success('Confirmed')">Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>

    <!-- Text Divider -->
    <Card v-else-if="section === 'text-divider'" class="max-w-lg">
      <CardContent class="space-y-4 pt-6">
        <p class="text-sm text-foreground">Section above divider</p>
        <div class="flex items-center gap-3">
          <Separator class="flex-1" />
          <span class="text-xs font-medium text-muted-foreground">OR</span>
          <Separator class="flex-1" />
        </div>
        <p class="text-sm text-foreground">Section below divider</p>
      </CardContent>
    </Card>

    <!-- Timeline -->
    <Card v-else-if="section === 'timeline-basic' || section === 'timeline-fullscreen'">
      <CardContent class="pt-6">
        <ol class="relative space-y-6 border-l border-border pl-6">
          <li v-for="event in events" :key="event.id" class="relative">
            <span class="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
            <div class="flex items-center justify-between gap-4">
              <p class="text-sm font-medium text-title">{{ event.title }}</p>
              <span class="text-xs text-muted-foreground">{{ event.time }}</span>
            </div>
            <p class="mt-0.5 text-sm text-muted-foreground">{{ event.detail }}</p>
          </li>
        </ol>
      </CardContent>
    </Card>

    <!-- Tour -->
    <Card v-else-if="section === 'tour'" class="max-w-lg">
      <CardHeader><CardTitle>Guided Tour Demo</CardTitle></CardHeader>
      <CardContent class="space-y-3 text-sm text-foreground">
        <p>Step 1 of 3: Use the sidebar navigation to browse available components and patterns.</p>
        <Button @click="toast.info('Tour step advanced')">Next Step</Button>
      </CardContent>
    </Card>

    <!-- Treeview -->
    <Card v-else-if="section === 'treeview'" class="max-w-sm">
      <CardContent class="pt-6">
        <Tree :items="treeItems" />
      </CardContent>
    </Card>

    <!-- Miscellaneous -->
    <div v-else class="space-y-6">
      <Card>
        <CardContent class="flex flex-wrap items-center gap-3 pt-6">
          <Badge>New</Badge>
          <Badge variant="info">Beta</Badge>
          <Badge variant="outline">v0.1.2</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>EntityCell</CardTitle>
          <CardDescription>Reusable avatar/thumbnail + title + meta + subtitle table cell.</CardDescription>
        </CardHeader>
        <CardContent class="grid gap-4 sm:grid-cols-2">
          <EntityCell
            variant="user"
            title="Abhishek Prajapati"
            meta="#1"
            subtitle="mail@gplrock.com"
          />
          <EntityCell
            variant="product"
            title="Wireless Headphones"
            meta="#845"
          />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
