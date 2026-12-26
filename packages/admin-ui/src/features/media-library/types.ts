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

export interface MediaFolder {
  id: string
  name: string
}

export type MediaMetadata = Pick<MediaAsset, 'title' | 'alt' | 'caption' | 'folder'>

// Reject on failure. Only the resolved server values are committed to the model.
export interface MediaLibraryServer {
  save: (id: string, patch: Partial<MediaMetadata>) => Promise<MediaAsset>
  delete: (ids: string[]) => Promise<void>
  createFolder: (name: string) => Promise<MediaFolder>
}
