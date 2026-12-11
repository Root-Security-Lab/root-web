import { useGSAP } from '@gsap/react'
import { useRef, type ComponentType } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '../../lib/gsap'
import {
  IconAgentRag,
  IconAiSecurity,
  IconChallengeCup,
  IconHarmonyOS,
  IconIscc,
  IconKunpeng,
  IconKylin,
  IconNationalInnovation,
  IconOpenEuler,
  IconOutreach,
  IconRootTech,
  IconSmartSecurity,
} from '../icons/BrandWallIcons'

type BrandItem = {
  label: string
  Icon: ComponentType<{ className?: string }>
}

const TECH: BrandItem[] = [
  { label: 'openEuler', Icon: IconOpenEuler },
  { label: '银河麒麟', Icon: IconKylin },
  { label: 'HarmonyOS', Icon: IconHarmonyOS },
  { label: '鲲鹏适配', Icon: IconKunpeng },
  { label: 'AI 安全', Icon: IconAiSecurity },
  { label: 'Agent / RAG', Icon: IconAgentRag },
]

const PROOF: BrandItem[] = [
  { label: '挑战杯', Icon: IconChallengeCup },
  { label: '国创赛', Icon: IconNationalInnovation },
  { label: 'ISCC', Icon: IconIscc },
  { label: '信创科普', Icon: IconOutreach },
  { label: '根技术', Icon: IconRootTech },
  { label: '智能安全', Icon: IconSmartSecurity },
]

function Track({
  items,
  reverse = false,
  tone,
}: {
  items: readonly BrandItem[]
  reverse?: boolean
  tone: 'tech' | 'proof'
}) {
  const loop = [...items, ...items]
  const accent =
    tone === 'tech'
      ? 'border-fluoro/30 bg-fluoro/10 text-fluoro'
      : 'border-ember/35 bg-ember/10 text-ember'

  return (
    <div className="marquee-mask overflow-hidden">
      <div
        className={`marquee-track items-center gap-x-8 px-6 md:gap-x-12 ${
          reverse ? 'marquee-track-reverse' : ''
        }`}
      >
        {loop.map((item, index) => (
          <span
            key={`${item.label}-${index}`}
            className="inline-flex items-center gap-8 whitespace-nowrap md:gap-12"
          >
            <span className="inline-flex items-center gap-3">
              <span
                className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border ${accent}`}
              >
                <item.Icon className="size-5" />
              </span>
              <span className="font-display text-sm font-semibold tracking-[0.06em] text-paper md:text-[15px]">
                {item.label}
              </span>
            </span>
            <span
              className={`h-px w-8 shrink-0 md:w-12 ${
                tone === 'tech' ? 'bg-fluoro/25' : 'bg-ember/30'
              }`}
              aria-hidden
            />
          </span>
        ))}
      </div>
    </div>
  )
}

export function TechMarquee() {
  const sectionRef = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      ensureGsap()
      const section = sectionRef.current
      if (!section || prefersReducedMotion()) return

      gsap.from(section.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 12,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      aria-label="技术与成果品牌墙"
      className="relative overflow-hidden border-y border-white/8 bg-night py-6 md:py-7"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fluoro/40 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-16 bg-gradient-to-r from-night to-transparent md:w-28"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-16 bg-gradient-to-l from-night to-transparent md:w-28"
        aria-hidden
      />

      <div className="relative space-y-5">
        <div data-reveal-item className="flex items-center gap-4 px-5 md:px-8">
          <p className="shrink-0 text-[11px] font-semibold tracking-[0.2em] text-fluoro/80">
            STACK
          </p>
          <div className="h-px flex-1 bg-white/8" />
        </div>
        <Track items={TECH} tone="tech" />

        <div data-reveal-item className="flex items-center gap-4 px-5 md:px-8">
          <p className="shrink-0 text-[11px] font-semibold tracking-[0.2em] text-ember/90">
            PROOF
          </p>
          <div className="h-px flex-1 bg-white/8" />
        </div>
        <Track items={PROOF} reverse tone="proof" />
      </div>
    </section>
  )
}
