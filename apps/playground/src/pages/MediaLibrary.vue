<script setup lang="ts">
import { ref } from 'vue'
import { MediaLibraryView, type MediaAsset, type MediaKind } from '@flipozo/admin-ui/media-library'

const folders = ref(['Brand', 'Marketing', 'Products', 'System'])

const assets = ref<MediaAsset[]>([
  {
    id: 'med-1',
    name: 'hero-banner-q4.webp',
    title: 'Q4 Storefront Hero Banner',
    kind: 'image',
    mime: 'image/webp',
    size: 842_100,
    dimensions: '1920 × 1080',
    folder: 'Marketing',
    alt: 'Minimalist workspace hero banner for Q4 campaign',
    caption: 'Homepage primary hero graphic',
    url: 'https://cdn.example.com/media/hero-banner-q4.webp',
    uploadedAt: '2026-12-14',
    accent: 'from-slate-100 to-slate-200',
  },
  {
    id: 'med-2',
    name: 'product-headphones-studio.png',
    title: 'Wireless Headphones Studio Shot',
    kind: 'image',
    mime: 'image/png',
    size: 1_420_500,
    dimensions: '1600 × 1600',
    folder: 'Products',
    alt: 'Matte black wireless headphones on light studio surface',
    caption: 'Primary SKU-402 gallery image',
    url: 'https://cdn.example.com/media/product-headphones-studio.png',
    uploadedAt: '2026-12-12',
    accent: 'from-zinc-100 to-stone-200',
  },
  {
    id: 'med-3',
    name: 'onboarding-walkthrough.mp4',
    title: 'Workspace Onboarding Walkthrough',
    kind: 'video',
    mime: 'video/mp4',
    size: 18_450_000,
    dimensions: '1920 × 1080',
    duration: '02:14',
    folder: 'Marketing',
    alt: 'Product walkthrough video',
    caption: 'Embedded on getting started page',
    url: 'https://cdn.example.com/media/onboarding-walkthrough.mp4',
    uploadedAt: '2026-12-10',
    accent: 'from-slate-100 to-blue-100',
  },
  {
    id: 'med-4',
    name: 'brand-guidelines-2026.pdf',
    title: 'Brand Guidelines 2026',
    kind: 'document',
    mime: 'application/pdf',
    size: 3_120_000,
    folder: 'Brand',
    alt: 'Brand guidelines document',
    caption: 'Official typography and color spec',
    url: 'https://cdn.example.com/media/brand-guidelines-2026.pdf',
    uploadedAt: '2026-12-08',
    accent: 'from-neutral-100 to-slate-200',
  },
  {
    id: 'med-5',
    name: 'notification-chime.mp3',
    title: 'Order Notification Chime',
    kind: 'audio',
    mime: 'audio/mpeg',
    size: 245_000,
    duration: '00:03',
    folder: 'System',
    alt: 'Subtle notification audio chime',
    caption: 'POS order alert sound',
    url: 'https://cdn.example.com/media/notification-chime.mp3',
    uploadedAt: '2026-12-05',
    accent: 'from-stone-100 to-neutral-200',
  },
  {
    id: 'med-6',
    name: 'lookbook-winter-01.jpg',
    title: 'Winter Lookbook Editorial',
    kind: 'image',
    mime: 'image/jpeg',
    size: 980_400,
    dimensions: '1440 × 1800',
    folder: 'Marketing',
    alt: 'Winter collection editorial portrait',
    caption: 'Blog post featured cover',
    url: 'https://cdn.example.com/media/lookbook-winter-01.jpg',
    uploadedAt: '2026-12-02',
    accent: 'from-slate-100 to-zinc-200',
  },
  {
    id: 'med-7',
    name: 'invoice-template-v3.pdf',
    title: 'Enterprise Invoice Template',
    kind: 'document',
    mime: 'application/pdf',
    size: 512_800,
    folder: 'System',
    alt: 'Enterprise invoice layout PDF',
    caption: 'Billing export attachment',
    url: 'https://cdn.example.com/media/invoice-template-v3.pdf',
    uploadedAt: '2026-11-29',
    accent: 'from-gray-100 to-slate-200',
  },
  {
    id: 'med-8',
    name: 'desk-lamp-detail.webp',
    title: 'Minimalist Desk Lamp Detail',
    kind: 'image',
    mime: 'image/webp',
    size: 615_200,
    dimensions: '1200 × 1200',
    folder: 'Products',
    alt: 'Brushed aluminum desk lamp close-up',
    caption: 'Catalog thumbnail',
    url: 'https://cdn.example.com/media/desk-lamp-detail.webp',
    uploadedAt: '2026-11-25',
    accent: 'from-zinc-100 to-slate-200',
  },
])
function detectKind(mime: string, name: string): MediaKind {
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(name)) return 'image'
  if (mime.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(name)) return 'video'
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg)$/i.test(name)) return 'audio'
  return 'document'
}

function demoUpload(files: File[], folder: string) {
  const created: MediaAsset[] = files.map((file, idx) => {
    const kind = detectKind(file.type, file.name)
    return {
      id: `med-${Date.now()}-${idx}`,
      name: file.name,
      title: file.name.replace(/\.[^.]+$/, ''),
      kind,
      mime: file.type || 'application/octet-stream',
      size: file.size,
      folder: folder || 'General',
      alt: '',
      caption: '',
      url: '',
      uploadedAt: new Date().toISOString().slice(0, 10),
      accent: 'from-slate-100 to-slate-200',
    }
  })

  assets.value = [...created, ...assets.value]
}
</script>

<template>
  <MediaLibraryView v-model="assets" v-model:folders="folders" @upload="demoUpload" />
</template>
