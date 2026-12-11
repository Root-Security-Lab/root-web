import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'
import { asset } from '../../lib/asset'

type LazyImageProps = {
  src: string
  alt: string
  className?: string
  rootMargin?: string
} & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'className'>

export function LazyImage({
  src,
  alt,
  className = '',
  rootMargin = '200px 0px',
  onLoad,
  ...rest
}: LazyImageProps) {
  const resolvedSrc = src.startsWith('http') ? src : asset(src)
  const ref = useRef<HTMLImageElement | null>(null)
  const [readySrc, setReadySrc] = useState<string | undefined>(undefined)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (!('IntersectionObserver' in window)) {
      setReadySrc(resolvedSrc)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setReadySrc(resolvedSrc)
          observer.disconnect()
        }
      },
      { rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, resolvedSrc])

  return (
    <img
      ref={ref}
      src={readySrc}
      alt={alt}
      decoding="async"
      className={`${className} transition-opacity duration-500 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
      onLoad={(e) => {
        setLoaded(true)
        onLoad?.(e)
      }}
      {...rest}
    />
  )
}
