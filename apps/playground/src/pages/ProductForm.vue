<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronDown, Info, MoveLeft, Plus, Trash2 } from '@lucide/vue'
import {
  ActionMenu,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  EditorLayout,
  FormField,
  Input,
  MediaCard,
  PublishingCard,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StatusBadge,
  Switch,
  TaxonomyCard,
  Textarea,
  TextEditor,
  useToast,
  type PublishingStatusOption,
  type TaxonomyGroup,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const isEdit = computed(() => Boolean(route.params.id))
const productId = computed(() => (route.params.id ? String(route.params.id) : ''))
const saving = ref(false)
const loading = ref(false)

type ProductTab = 'edit' | 'upgrades' | 'integrations' | 'licenses'
const activeTab = ref<ProductTab>('edit')
const tabs: { id: ProductTab; label: string }[] = [
  { id: 'edit', label: 'Edit Product' },
  { id: 'upgrades', label: 'Upgrade Paths' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'licenses', label: 'License Settings' },
]

const compareAtOpen = ref(false)
const skuOpen = ref(false)

interface DownloadAsset {
  id: string
  name: string
  url: string
}

const form = ref({
  title: '',
  slug: '',
  shortDescription: '',
  longDescription: '',
  status: 'draft' as 'draft' | 'active' | 'out_of_stock',
  limitOnePerOrder: false,
  disableReviews: false,
  productType: 'simple' as 'simple' | 'variable',
  isSubscription: false,
  billingInterval: 'yearly' as 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly',
  trialDays: '',
  enableInstallment: false,
  hasSetupFee: false,
  setupFee: '',
  price: '0',
  compareAtPrice: '0',
  sku: '',
  manageInventory: false,
  stock: '100',
  lowStockThreshold: '10',
  allowBackorders: false,
  hasDownloads: false,
  downloads: [] as DownloadAsset[],
})

watch(
  () => form.value.isSubscription,
  (enabled) => {
    if (enabled) compareAtOpen.value = true
  },
)

const shortDescriptionWords = computed(() => {
  const text = form.value.shortDescription.trim()
  if (!text) return 0
  return text.split(/\s+/).length
})

const productStatusOptions: PublishingStatusOption[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'out_of_stock', label: 'Out of Stock' },
]

const categoryOptions = ref(['Software', 'Hardware', 'Templates', 'Bundles', 'Accessories'])
const selectedCategories = ref<string[]>([])
const brandOptions = ref(['Flipozo', 'Acme', 'Northwind', 'Studio Labs'])
const selectedBrands = ref<string[]>([])

const taxonomyGroups = computed<TaxonomyGroup[]>(() => [
  {
    key: 'categories',
    label: 'Categories',
    options: categoryOptions.value,
    selected: selectedCategories.value,
    addLabel: 'Add Category',
  },
  {
    key: 'brands',
    label: 'Brands',
    options: brandOptions.value,
    selected: selectedBrands.value,
    addLabel: 'Add Brand',
  },
])

function handleToggleTaxonomy(groupKey: string, value: string) {
  if (groupKey === 'categories') {
    selectedCategories.value = selectedCategories.value.includes(value)
      ? selectedCategories.value.filter((item) => item !== value)
      : [...selectedCategories.value, value]
  } else if (groupKey === 'brands') {
    selectedBrands.value = selectedBrands.value.includes(value)
      ? selectedBrands.value.filter((item) => item !== value)
      : [...selectedBrands.value, value]
  }
}

function handleCreateTerm(groupKey: string, value: string) {
  if (groupKey === 'categories') {
    if (!categoryOptions.value.includes(value)) categoryOptions.value.push(value)
    if (!selectedCategories.value.includes(value)) {
      selectedCategories.value = [...selectedCategories.value, value]
    }
  } else if (groupKey === 'brands') {
    if (!brandOptions.value.includes(value)) brandOptions.value.push(value)
    if (!selectedBrands.value.includes(value)) {
      selectedBrands.value = [...selectedBrands.value, value]
    }
  }
}

const mediaItems = ref<string[]>([])

function addDownloadAsset() {
  form.value.downloads.push({
    id: `dl-${Date.now()}`,
    name: '',
    url: '',
  })
}

function removeDownloadAsset(id: string) {
  form.value.downloads = form.value.downloads.filter((item) => item.id !== id)
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function onTitleBlur() {
  if (!form.value.slug && form.value.title.trim()) {
    form.value.slug = slugify(form.value.title)
  }
}

function copyText(value: string, label: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    void navigator.clipboard.writeText(value)
  }
  toast.success('Copied', `${label} copied to clipboard.`)
}

function handleSave() {
  if (!form.value.title.trim()) {
    toast.error('Title required', 'Please enter a product title before saving.')
    return
  }
  saving.value = true
  setTimeout(async () => {
    try {
      await mockApi.saveProduct({
        id: isEdit.value ? productId.value : undefined,
        sku: form.value.sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
        name: form.value.title.trim(),
        category: selectedCategories.value[0] || 'Software',
        price: Number(form.value.price) || 0,
        stock: form.value.manageInventory ? Number(form.value.stock) || 0 : 0,
        status: form.value.status,
      })
      toast.success(
        isEdit.value ? 'Product updated' : 'Product created',
        `${form.value.title.trim()} saved successfully.`,
      )
      if (!isEdit.value) {
        router.push('/products')
      }
    } finally {
      saving.value = false
    }
  }, 350)
}

onMounted(async () => {
  if (!isEdit.value) return
  loading.value = true
  try {
    const list = await mockApi.listProducts()
    const match = list.find((item) => item.id === productId.value)
    if (match) {
      form.value.title = match.name
      form.value.slug = slugify(match.name)
      form.value.sku = match.sku
      form.value.price = String(match.price)
      form.value.stock = String(match.stock)
      form.value.status = match.status
      form.value.manageInventory = match.stock > 0
      selectedCategories.value = match.category ? [match.category] : []
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <form class="space-y-5" @submit.prevent="handleSave">
    <!-- Header Bar -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-label="Back to products"
            class="inline-flex cursor-pointer items-center text-foreground transition-colors hover:text-muted-foreground"
            @click="router.push('/products')"
          >
            <MoveLeft class="size-4" aria-hidden="true" />
          </button>
          <h1 class="text-sm font-semibold text-title">
            {{ isEdit ? form.title || 'Edit Product' : 'Add New Product' }}
          </h1>
          <span class="text-xs text-muted-foreground tabular-nums">
            #{{ isEdit ? productId : 'new' }}
          </span>
          <StatusBadge :status="form.status" />
        </div>

        <div class="flex items-center gap-2">
          <ActionMenu
            variant="outline"
            open-on-hover
            align="end"
            label="More Actions"
            :items="[
              {
                label: 'Duplicate product',
                onSelect: () => toast.info('Duplicate queued', 'Product clone created (demo).'),
              },
              {
                label: 'Preview storefront',
                onSelect: () => toast.info('Preview', `Opening /products/${form.slug || 'draft'}`),
              },
              {
                label: 'Delete product',
                destructive: true,
                onSelect: () => {
                  toast.error('Deleted', 'Product removed (demo).')
                  router.push('/products')
                },
              },
            ]"
          />
          <Button type="submit" shortcut="⌘S" :loading="saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </Button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-6" role="tablist" aria-label="Product sections">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          class="cursor-pointer border-b-2 pb-1.5 text-xs font-medium transition-colors"
          :class="
            activeTab === tab.id
              ? 'border-foreground text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Main Edit Tab -->
    <EditorLayout v-if="activeTab === 'edit'">
        <!-- Basic Info -->
        <Card>
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Title" required>
              <Input
                :id="id"
                v-model="form.title"
                placeholder="Enter product title"
                @blur="onTitleBlur"
              />
            </FormField>

            <FormField v-slot="{ id }" label="Short description">
              <Textarea
                :id="id"
                v-model="form.shortDescription"
                :rows="3"
                placeholder="Brief summary shown below the product title"
              />
              <p class="mt-1 text-xs text-muted-foreground tabular-nums">
                {{ shortDescriptionWords }} Words of 20
              </p>
            </FormField>
          </CardContent>
        </Card>

        <!-- Long Description -->
        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-sm font-medium">Long Description</CardTitle>
          </CardHeader>
          <CardContent class="space-y-3">
            <TextEditor
              v-model="form.longDescription"
              min-height-class="min-h-[200px]"
              placeholder="Write detailed product description..."
            />
          </CardContent>
        </Card>

        <!-- Pricing -->
        <Card>
          <CardHeader
            class="flex flex-row items-center justify-between gap-3 border-b border-border/70 pb-3.5"
          >
            <CardTitle class="text-sm font-semibold">Pricing</CardTitle>
            <div class="w-36">
              <Select v-model="form.productType">
                <SelectTrigger aria-label="Product type" class="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">Simple</SelectItem>
                  <SelectItem value="variable">Variable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent class="divide-y divide-border/70 p-0">
            <!-- Core Price & Subscription -->
            <div class="space-y-4 p-5">
              <div class="flex items-center justify-between gap-3">
                <p class="text-sm font-semibold text-foreground">Pricing</p>
                <label
                  class="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground"
                >
                  <span>Subscription</span>
                  <Switch v-model="form.isSubscription" aria-label="Subscription" />
                </label>
              </div>

              <FormField v-slot="{ id }" label="Price" required>
                <div class="relative">
                  <span
                    class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground"
                  >
                    $
                  </span>
                  <Input
                    :id="id"
                    v-model="form.price"
                    type="number"
                    min="0"
                    step="0.01"
                    class="pl-7 tabular-nums"
                  />
                </div>
              </FormField>
            </div>

            <!-- Additional display prices (Compare-at & Subscription) -->
            <div class="p-5">
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                @click="compareAtOpen = !compareAtOpen"
              >
                <span v-if="compareAtOpen" class="text-sm font-semibold text-foreground">
                  Additional display prices
                </span>
                <Badge
                  v-else
                  variant="outline"
                  class="gap-1.5 font-normal text-foreground tabular-nums"
                >
                  Compare-at
                  <span class="text-muted-foreground">{{ form.compareAtPrice || '0' }}</span>
                </Badge>
                <ChevronDown
                  class="size-4 shrink-0 text-muted-foreground transition-transform"
                  :class="compareAtOpen && 'rotate-180'"
                  aria-hidden="true"
                />
              </button>

              <div v-if="compareAtOpen" class="mt-4 space-y-4">
                <div class="grid gap-4 sm:grid-cols-2">
                  <div class="space-y-1.5">
                    <label
                      class="inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
                    >
                      Compare at price
                      <Info class="size-3.5 text-muted-foreground" aria-hidden="true" />
                    </label>
                    <div class="relative">
                      <span
                        class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground"
                      >
                        $
                      </span>
                      <Input
                        v-model="form.compareAtPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Compare at price"
                        class="pl-7 tabular-nums"
                      />
                    </div>
                  </div>

                  <div v-if="form.isSubscription" class="space-y-1.5">
                    <label class="block text-sm font-medium text-foreground">
                      Interval
                      <span class="ml-0.5 text-destructive" aria-hidden="true">*</span>
                    </label>
                    <Select v-model="form.billingInterval">
                      <SelectTrigger aria-label="Billing interval">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <template v-if="form.isSubscription">
                  <div class="grid gap-4 sm:grid-cols-2">
                    <div class="space-y-1.5">
                      <label
                        class="inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
                      >
                        Trial Days
                        <Info class="size-3.5 text-muted-foreground" aria-hidden="true" />
                      </label>
                      <Input
                        v-model="form.trialDays"
                        type="number"
                        min="0"
                        placeholder="Trial Days"
                        class="tabular-nums"
                      />
                    </div>
                  </div>

                  <label
                    class="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
                  >
                    <Checkbox v-model="form.enableInstallment" />
                    <span>Enable installment payment</span>
                  </label>

                  <div class="space-y-3">
                    <label
                      class="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
                    >
                      <Switch v-model="form.hasSetupFee" aria-label="Setup fee" />
                      <span>Setup fee</span>
                    </label>

                    <div v-if="form.hasSetupFee" class="grid gap-4 sm:grid-cols-2">
                      <FormField v-slot="{ id }" label="Setup fee amount ($)">
                        <Input
                          :id="id"
                          v-model="form.setupFee"
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          class="tabular-nums"
                        />
                      </FormField>
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <!-- SKU -->
            <div class="p-5">
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                @click="skuOpen = !skuOpen"
              >
                <Badge variant="outline" class="gap-1.5 font-normal text-foreground">
                  SKU
                  <span v-if="form.sku" class="text-muted-foreground">{{ form.sku }}</span>
                </Badge>
                <ChevronDown
                  class="size-4 shrink-0 text-muted-foreground transition-transform"
                  :class="skuOpen && 'rotate-180'"
                  aria-hidden="true"
                />
              </button>

              <div v-if="skuOpen" class="mt-4 max-w-sm">
                <FormField v-slot="{ id }" label="SKU">
                  <Input :id="id" v-model="form.sku" placeholder="e.g. PRO-106" />
                </FormField>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- Inventory Management -->
        <Card>
          <CardContent class="space-y-4 p-5">
            <div class="flex items-center gap-3">
              <Switch v-model="form.manageInventory" aria-label="Inventory Management" />
              <span class="text-sm font-semibold text-foreground">Inventory Management</span>
            </div>

            <div v-if="form.manageInventory" class="grid gap-4 pt-2 sm:grid-cols-2">
              <FormField v-slot="{ id }" label="Stock Quantity">
                <Input :id="id" v-model="form.stock" type="number" min="0" class="tabular-nums" />
              </FormField>
              <FormField v-slot="{ id }" label="Low Stock Threshold">
                <Input
                  :id="id"
                  v-model="form.lowStockThreshold"
                  type="number"
                  min="0"
                  class="tabular-nums"
                />
              </FormField>
              <label
                class="flex cursor-pointer items-center gap-2.5 text-sm text-foreground sm:col-span-2"
              >
                <Checkbox v-model="form.allowBackorders" />
                Allow backorders when out of stock
              </label>
            </div>
          </CardContent>
        </Card>

        <!-- Downloadable Assets -->
        <Card>
          <CardContent class="space-y-4 p-5">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <Switch v-model="form.hasDownloads" aria-label="Downloadable Asset(s)" />
                <span class="text-sm font-semibold text-foreground">Downloadable Asset(s)</span>
              </div>
              <Button
                v-if="form.hasDownloads"
                type="button"
                variant="outline"
                size="sm"
                @click="addDownloadAsset"
              >
                <Plus class="size-3.5" aria-hidden="true" />
                Add File
              </Button>
            </div>

            <div v-if="form.hasDownloads" class="space-y-3 pt-2">
              <p v-if="form.downloads.length === 0" class="text-xs text-muted-foreground">
                No files attached yet. Click "Add File" to include downloadable assets.
              </p>
              <div
                v-for="asset in form.downloads"
                :key="asset.id"
                class="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end"
              >
                <FormField v-slot="{ id }" label="File Name">
                  <Input :id="id" v-model="asset.name" placeholder="Release ZIP" />
                </FormField>
                <FormField v-slot="{ id }" label="File URL">
                  <Input :id="id" v-model="asset.url" placeholder="https://cdn.example.com/..." />
                </FormField>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove file"
                  @click="removeDownloadAsset(asset.id)"
                >
                  <Trash2 class="size-4 text-destructive" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      <!-- Right Column -->
      <template #sidebar>
        <PublishingCard
          :status="form.status"
          v-model:slug="form.slug"
          :status-options="productStatusOptions"
          slug-placeholder="product-slug"
          base-url="https://example.com/products"
          view-label="View Product"
          @update:status="form.status = $event as 'draft' | 'active' | 'out_of_stock'"
          @copy-url="copyText($event, 'Permalink')"
        >
          <template #extra>
            <label
              class="flex cursor-pointer items-start gap-2.5 text-sm leading-snug text-foreground"
            >
              <Checkbox v-model="form.limitOnePerOrder" class="mt-0.5" />
              <span>Limit purchases to 1 item per order</span>
            </label>
            <label
              class="flex cursor-pointer items-start gap-2.5 text-sm leading-snug text-foreground"
            >
              <Checkbox v-model="form.disableReviews" class="mt-0.5" />
              <span>Disable reviews for this product</span>
            </label>
          </template>
        </PublishingCard>

        <MediaCard v-model="mediaItems" multiple />

        <TaxonomyCard
          title="Product Taxonomies"
          :groups="taxonomyGroups"
          @toggle="handleToggleTaxonomy"
          @create-term="handleCreateTerm"
        />
      </template>
    </EditorLayout>

    <!-- Secondary Tabs -->
    <Card v-else>
      <CardHeader>
        <CardTitle class="text-base font-semibold">
          {{ tabs.find((t) => t.id === activeTab)?.label }}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p class="text-sm text-muted-foreground">
          Configure {{ tabs.find((t) => t.id === activeTab)?.label.toLowerCase() }} for
          {{ form.title || 'this product' }}. Connect your backend options inside this slot.
        </p>
      </CardContent>
    </Card>
  </form>
</template>
