import type { ComponentPropsWithoutRef } from 'react'
import { certificateFiles } from '../../content/certificateFiles'
import { asset } from '../../lib/asset'

type LazyImageProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
  src: string
  alt: string
}

export function LazyImage({ src, alt, ...props }: LazyImageProps) {
  const preview = certificateFiles.some((file) => src === '/media/' + file)
  return (
    <img
      src={
        src.startsWith('http')
          ? src
          : asset(preview ? src + '.thumb.webp' : src)
      }
      alt={alt}
      loading="lazy"
      decoding="async"
      {...props}
    />
  )
}
