<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  Avatar,
  Badge,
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
} from '@flipozo/admin-ui'

const route = useRoute()

const section = computed(() => String(route.params.section || 'avatar'))

const titleMap: Record<string, string> = {
  avatar: 'Avatar',
  'drag-and-drop': 'Drag & Drop',
  'perfect-scrollbar': 'Perfect Scrollbar',
  ratings: 'Ratings',
  'text-divider': 'Text Divider',
  treeview: 'Treeview',
  miscellaneous: 'Miscellaneous',
}

const pageTitle = computed(() => titleMap[section.value] ?? 'Extended UI')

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

    <!-- Drag & Drop -->
    <Card v-else-if="section === 'drag-and-drop'" class="max-w-md">
      <CardHeader><CardTitle>Reorderable List</CardTitle></CardHeader>
      <CardContent>
        <SortableList v-model="sortableItems" />
      </CardContent>
    </Card>

    <!-- Perfect Scrollbar -->
    <Card v-else-if="section === 'perfect-scrollbar'" class="max-w-md">
      <CardContent class="pt-6">
        <ScrollArea class="h-48">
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
          <CardDescription
            >Reusable avatar/thumbnail + title + meta + subtitle table cell.</CardDescription
          >
        </CardHeader>
        <CardContent class="grid gap-4 sm:grid-cols-2">
          <EntityCell
            variant="user"
            title="Abhishek Prajapati"
            meta="#1"
            subtitle="mail@gplrock.com"
          />
          <EntityCell variant="product" title="Wireless Headphones" meta="#845" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
