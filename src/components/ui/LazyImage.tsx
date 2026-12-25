import type { ComponentPropsWithoutRef } from 'react'
import { asset } from '../../lib/asset'

type LazyImageProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
  src: string
  alt: string
}

export function LazyImage({ src, alt, ...props }: LazyImageProps) {
  return (
    <img
      src={src.startsWith('http') ? src : asset(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      {...props}
    />
  )
}
