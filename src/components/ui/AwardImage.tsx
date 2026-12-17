import { LazyImage } from './LazyImage'

export function AwardImage({
  src,
  wide = false,
}: {
  src: string
  wide?: boolean
}) {
  const aspect = wide ? 'aspect-[16/10]' : 'aspect-[4/3]'
  return (
    <LazyImage
      src={src}
      alt=""
      draggable={false}
      className={`${aspect} w-full object-cover`}
    />
  )
}
