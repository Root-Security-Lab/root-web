import { LazyImage } from './LazyImage'

export function AwardImage({ src }: { src: string }) {
  return (
    <LazyImage
      src={src}
      alt=""
      draggable={false}
      className="aspect-[4/3] w-full object-contain"
    />
  )
}
