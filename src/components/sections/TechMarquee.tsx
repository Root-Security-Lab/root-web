import type { ComponentType } from 'react'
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
}: {
  items: readonly BrandItem[]
  reverse?: boolean
}) {
  const loop = [...items, ...items]

  return (
    <div className="marquee-mask overflow-hidden">
      <div
        className={`marquee-track items-center gap-x-3 px-4 md:gap-x-4 ${
          reverse ? 'marquee-track-reverse' : ''
        }`}
      >
        {loop.map((item, index) => (
          <span
            key={`${item.label}-${index}`}
            className="inline-flex items-center gap-3 whitespace-nowrap"
          >
            <span
              className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 ${
                reverse
                  ? 'border-ember/25 bg-night/50 text-paper'
                  : 'border-fluoro/20 bg-night/50 text-paper'
              }`}
            >
              <span
                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full ${
                  reverse
                    ? 'bg-ember/15 text-ember'
                    : 'bg-fluoro/15 text-fluoro'
                }`}
              >
                <item.Icon className="size-4" />
              </span>
              <span className="font-display text-[13px] font-medium tracking-[0.08em] text-paper/88 md:text-sm">
                {item.label}
              </span>
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

export function TechMarquee() {
  return (
    <section
      aria-label="技术与成果品牌墙"
      className="relative overflow-hidden border-y border-white/6 bg-night-soft/95 py-5 md:py-6"
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-14 bg-gradient-to-r from-night-soft to-transparent md:w-24"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-14 bg-gradient-to-l from-night-soft to-transparent md:w-24"
        aria-hidden
      />

      <div className="relative space-y-3.5">
        <Track items={TECH} />
        <Track items={PROOF} reverse />
      </div>
    </section>
  )
}
