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

const brands: BrandItem[] = [
  { label: 'openEuler', Icon: IconOpenEuler },
  { label: '银河麒麟', Icon: IconKylin },
  { label: 'HarmonyOS', Icon: IconHarmonyOS },
  { label: '鲲鹏适配', Icon: IconKunpeng },
  { label: 'AI 安全', Icon: IconAiSecurity },
  { label: 'Agent / RAG', Icon: IconAgentRag },
  { label: '挑战杯', Icon: IconChallengeCup },
  { label: '国创赛', Icon: IconNationalInnovation },
  { label: 'ISCC', Icon: IconIscc },
  { label: '信创科普', Icon: IconOutreach },
  { label: '根技术', Icon: IconRootTech },
  { label: '智能安全', Icon: IconSmartSecurity },
]

function BrandRow({
  items,
  duplicate = false,
}: {
  items: BrandItem[]
  duplicate?: boolean
}) {
  return (
    <ul className="brand-wall-row" aria-hidden={duplicate || undefined}>
      {items.map(({ label, Icon }) => (
        <li key={label} className="brand-wall-item">
          <Icon className="size-5 shrink-0" />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}

function BrandTrack() {
  return (
    <div className="brand-wall-window">
      <div className="brand-wall-track">
        <BrandRow items={brands} />
        <BrandRow items={brands} duplicate />
      </div>
    </div>
  )
}

export function TechMarquee() {
  return (
    <section aria-label="技术与成果品牌墙" className="brand-wall bg-night">
      <BrandTrack />
    </section>
  )
}
