import { FileAudio, FileText, FileVideo, Image as ImageIcon } from '@lucide/vue'
import type { MediaKind } from './types'

export function mediaKindIcon(kind: MediaKind) {
  if (kind === 'image') return ImageIcon
  if (kind === 'video') return FileVideo
  if (kind === 'audio') return FileAudio
  return FileText
}

export const MEDIA_CHECKER_CLASS =
  'bg-muted/60 [background-image:linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] [background-size:16px_16px] [background-position:0_0,0_8px,8px_-8px,-8px_0]'

export const MEDIA_CHECKER_SM_CLASS =
  'bg-muted/60 [background-image:linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] [background-size:12px_12px] [background-position:0_0,0_6px,6px_-6px,-6px_0]'
