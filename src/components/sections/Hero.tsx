import { useGSAP } from '@gsap/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useMagnetic } from '../../hooks/useMagnetic'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { asset } from '../../lib/asset'
import {
  canHoverFinePointer,
  ensureGsap,
  gsap,
  prefersReducedMotion,
} from '../../lib/gsap'

const PelicanBikeScene = lazy(() =>
  import('../hero/PelicanBikeScene').then((m) => ({
    default: m.PelicanBikeScene,
  })),
)

export function Hero() {
  const reducedMotion = usePrefersReducedMotion()
  const mobile = useIsMobile()
  const [webglOk, setWebglOk] = useState(true)
  const [heroActive, setHeroActive] = useState(true)
  const sectionRef = useRef<HTMLElement | null>(null)
  const sceneWrapRef = useRef<HTMLDivElement | null>(null)
  const headlineRef = useRef<HTMLHeadingElement | null>(null)
  const primaryCtaRef = useRef<HTMLAnchorElement | null>(null)

  useMagnetic(primaryCtaRef, { strength: 0.28 })

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas')
      const ok = !!(
        canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
      )
      setWebglOk(ok)
    } catch {
      setWebglOk(false)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      setHeroActive(window.scrollY < window.innerHeight * 0.85)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useGSAP(
    () => {
      ensureGsap()
      if (prefersReducedMotion()) return

      const headline = headlineRef.current
      if (headline) {
        gsap.from(headline, {
          opacity: 0,
          y: 20,
          duration: 0.55,
          ease: 'power2.out',
          delay: 0.08,
        })
      }

      const scene = sceneWrapRef.current
      const section = sectionRef.current
      if (!scene || !section || !canHoverFinePointer()) return

      const xTo = gsap.quickTo(scene, 'x', {
        duration: 0.55,
        ease: 'power3.out',
      })
      const yTo = gsap.quickTo(scene, 'y', {
        duration: 0.55,
        ease: 'power3.out',
      })
      const rotYTo = gsap.quickTo(scene, 'rotateY', {
        duration: 0.55,
        ease: 'power3.out',
      })
      const rotXTo = gsap.quickTo(scene, 'rotateX', {
        duration: 0.55,
        ease: 'power3.out',
      })

      gsap.set(scene, {
        transformPerspective: 1200,
        transformOrigin: '70% 50%',
      })

      const onMove = (e: PointerEvent) => {
        const r = section.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        xTo(px * -18)
        yTo(py * -10)
        rotYTo(px * 3.5)
        rotXTo(py * -2.5)
      }

      const onLeave = () => {
        xTo(0)
        yTo(0)
        rotYTo(0)
        rotXTo(0)
      }

      section.addEventListener('pointermove', onMove)
      section.addEventListener('pointerleave', onLeave)
      return () => {
        section.removeEventListener('pointermove', onMove)
        section.removeEventListener('pointerleave', onLeave)
      }
    },
    { scope: sectionRef },
  )

  const show3d = webglOk && !reducedMotion

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative isolate min-h-[100svh] overflow-hidden bg-night text-paper"
    >
      <div className="absolute inset-0 -z-10">
        {show3d ? (
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center bg-night">
                <img
                  src={asset('/brand/wordmark-on-dark.svg')}
                  alt=""
                  className="w-44 opacity-90 md:w-56"
                />
              </div>
            }
          >
            <div
              ref={sceneWrapRef}
              className="absolute inset-0 will-change-transform"
            >
              <PelicanBikeScene
                active={heroActive}
                enableBloom={heroActive}
                dpr={mobile ? 1.35 : [1, 1.85]}
              />
            </div>
          </Suspense>
        ) : (
          <div className="flex h-full items-center justify-end bg-[radial-gradient(circle_at_70%_40%,#161616_0%,#0B0B0B_55%)] pr-[8%] md:pr-[14%]">
            <img
              src={asset('/brand/wordmark-on-dark.svg')}
              alt=""
              className="w-40 opacity-90 md:w-56"
            />
          </div>
        )}
        {/* left readability veil — pelican scene owns the right plane */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-night via-night/70 to-transparent md:w-[58%] md:via-night/55" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-night to-transparent" />
      </div>

      <div className="container-narrow flex min-h-[100svh] flex-col justify-center px-5 pb-20 pt-28 md:px-8">
        <div className="motion-stagger max-w-xl">
          <p className="mb-4 flex items-center gap-2 text-sm font-medium tracking-[0.18em] text-fluoro md:text-base">
            <span
              className="pulse-dot inline-block size-2.5 shrink-0 rounded-full bg-fluoro"
              aria-hidden
            />
            {site.slogan}
          </p>
          <h1
            ref={headlineRef}
            className="font-display text-4xl font-bold leading-[1.15] tracking-tight text-paper sm:text-5xl md:text-6xl"
          >
            {site.hero.brand}
          </h1>
          <p className="mt-6 text-lg font-medium text-paper/95 md:text-xl">
            {site.hero.headline}
          </p>
          <p className="mt-4 max-w-md text-base leading-relaxed text-mist md:text-lg">
            {site.hero.support}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              ref={primaryCtaRef}
              to={site.hero.primaryCta.href}
              className="btn-press btn-shimmer inline-flex min-h-12 items-center rounded-xl bg-fluoro px-6 py-3.5 text-base font-bold tracking-wide text-ink shadow-[0_0_28px_rgba(91,255,197,0.32)] will-change-transform"
            >
              {site.hero.primaryCta.label}
            </Link>
            <Link
              to={site.hero.secondaryCta.href}
              className="btn-press btn-shimmer btn-shimmer-ember inline-flex min-h-12 items-center rounded-xl border-2 border-ember bg-night-soft px-6 py-3.5 text-base font-bold tracking-wide text-paper shadow-[0_0_24px_rgba(212,207,196,0.18)] hover:border-fluoro"
            >
              {site.hero.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
