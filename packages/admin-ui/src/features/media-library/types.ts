export type MediaKind = 'image' | 'video' | 'document' | 'audio'

export interface MediaAsset {
  id: string
  name: string
  title: string
  kind: MediaKind
  mime: string
  size: number
  dimensions?: string
  duration?: string
  folder: string
  alt: string
  caption: string
  url: string
  uploadedAt: string
  accent?: string
}

export type MediaViewMode = 'grid' | 'list'
