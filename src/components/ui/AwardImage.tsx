import { LazyImage } from './LazyImage'
import { certificateFiles } from '../../content/certificateFiles'

export function AwardImage({ src }: { src: string }) {
  const preview = certificateFiles.some((file) => src === '/media/' + file)
  return (
    <LazyImage
      src={preview ? src + '.thumb.webp' : src}
      alt=""
      draggable={false}
      className="aspect-[4/3] w-full object-contain"
    />
  )
}
