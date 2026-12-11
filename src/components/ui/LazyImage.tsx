import { useEffect, useRef, useState } from 'react'

type LazyImageProps = {
  src: string
  alt: string
  className?: string
  rootMargin?: string
}

export function LazyImage({
  src,
  alt,
  className = '',
  rootMargin = '200px 0px',
}: LazyImageProps) {
  const ref = useRef<HTMLImageElement | null>(null)
  const [readySrc, setReadySrc] = useState<string | undefined>(undefined)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (!('IntersectionObserver' in window)) {
      setReadySrc(src)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setReadySrc(src)
          observer.disconnect()
        }
      },
      { rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, src])

  return (
    <img
      ref={ref}
      src={readySrc}
      alt={alt}
      decoding="async"
      className={`${className} transition-opacity duration-500 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
      onLoad={() => setLoaded(true)}
    />
  )
}
