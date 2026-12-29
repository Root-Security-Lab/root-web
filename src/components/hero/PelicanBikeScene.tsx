import { copy } from '../../content/copy'
type PelicanBikeSceneProps = {
  active: boolean
  enableBloom?: boolean
  dpr?: number | [number, number]
}

/** Reuses weoifgiljb/muti-toy-projects pelican coastal ride demo. */
export function PelicanBikeScene({ active }: PelicanBikeSceneProps) {
  const toySrc = `${import.meta.env.BASE_URL}toys/pelican-cycling-3d.html?embed=1`

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#87b7ad]"
      aria-hidden={!active}
    >
      <iframe
        title={copy.pelicanBikeScene.frameTitle}
        src={toySrc}
        className="h-full w-full border-0"
        style={{
          pointerEvents: 'none',
          opacity: active ? 1 : 0.7,
          transition: 'opacity 200ms ease-out',
        }}
        loading="eager"
        referrerPolicy="no-referrer"
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[42%] bg-gradient-to-r from-night via-night/80 to-transparent md:w-[48%]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night to-transparent"
        aria-hidden
      />
    </div>
  )
}
