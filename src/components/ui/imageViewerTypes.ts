import type { Ref } from 'react'

export type ImageViewerItem = {
  title: string
  image: string
  visual?: string
  alt?: string
}

export type ImageViewer = {
  open: (items: readonly ImageViewerItem[], index: number) => void
}

export type ImageViewerDialogProps = {
  ref: Ref<ImageViewer>
  label: string
  previous: string
  next: string
  portrait?: boolean
}
