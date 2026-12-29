import { copy } from '../../content/copy'
import { useRef, useState, useImperativeHandle, type Ref } from 'react'
import { asset } from '../../lib/asset'

type ViewerItem = {
  title: string
  image: string
  visual?: string
  alt?: string
}

export type ImageViewer = {
  open: (items: readonly ViewerItem[], index: number) => void
}

type Props = {
  ref: Ref<ImageViewer>
  label: string
  previous: string
  next: string
  portrait?: boolean
}

export function ImageViewerDialog({
  ref,
  label,
  previous,
  next,
  portrait,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState<readonly ViewerItem[]>([])
  const [index, setIndex] = useState(0)
  const current = items[index]

  useImperativeHandle(
    ref,
    () => ({
      open(list, start) {
        if (!list[start]) return
        setItems(list)
        setIndex(start)
        dialog.current?.showModal()
      },
    }),
    [],
  )

  function move(step: number) {
    if (items.length > 1)
      setIndex((i) => (i + step + items.length) % items.length)
  }

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className={`award-viewer fixed inset-0 m-auto max-h-[95dvh] w-[94vw] bg-transparent p-2 text-paper ${portrait ? 'max-w-xl' : 'max-w-5xl'}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close()
      }}
    >
      <button
        type="button"
        aria-label={copy.imageViewerDialog.close}
        className="mb-2 ml-auto block size-11 cursor-pointer text-3xl"
        onClick={() => dialog.current?.close()}
      >
        ×
      </button>
      {current && (
        <img
          key={current.image}
          className={
            portrait
              ? 'mx-auto max-h-[70dvh] w-auto object-contain'
              : 'mx-auto h-[65dvh] w-full object-contain'
          }
          src={asset(current.image)}
          alt={current.alt ?? current.title}
        />
      )}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          className="coverflow-step shrink-0"
          aria-label={previous}
          disabled={items.length < 2}
          onClick={() => move(-1)}
        >
          ←
        </button>
        <p className="text-center text-sm md:text-base" aria-live="polite">
          {current?.title}
          {current?.visual && ' · ' + current.visual}
        </p>
        <button
          type="button"
          className="coverflow-step shrink-0"
          aria-label={next}
          disabled={items.length < 2}
          onClick={() => move(1)}
        >
          →
        </button>
      </div>
    </dialog>
  )
}
