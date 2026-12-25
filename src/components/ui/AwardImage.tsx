import { certificateThumb } from '../../content/certificateFiles'
import { LazyImage } from './LazyImage'

export function AwardImage({ src }: { src: string }) {
  return (
    <LazyImage
      src={certificateThumb(src)}
      alt=""
      draggable={false}
      className="aspect-[4/3] w-full object-contain"
    />
  )
}
