type PelicanBikeSceneProps = {
  active: boolean
  enableBloom?: boolean
  dpr?: number | [number, number]
}

/** Reuses weoifgiljb/muti-toy-projects pelican coastal ride demo. */
export function PelicanBikeScene({ active }: PelicanBikeSceneProps) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-night" aria-hidden={!active}>
      <iframe
        title="鹈鹕踩车"
        src="/toys/pelican-cycling-3d.html?embed=1"
        className="h-full w-full border-0"
        style={{
          pointerEvents: 'none',
          opacity: active ? 1 : 0.55,
          transition: 'opacity 200ms ease-out',
        }}
        loading="eager"
        referrerPolicy="no-referrer"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,transparent_0%,rgba(11,11,11,0.18)_55%,rgba(11,11,11,0.55)_100%)]"
        aria-hidden
      />
    </div>
  )
}
