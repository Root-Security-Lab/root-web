import { copy } from '../../content/copy'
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
import type { IconProps } from '../icons/types'

type BrandItem = {
  label: string
  Icon: ComponentType<IconProps>
}

const brands: BrandItem[] = [
  { label: 'openEuler', Icon: IconOpenEuler },
  { label: copy.techMarquee.kylin, Icon: IconKylin },
  { label: 'HarmonyOS', Icon: IconHarmonyOS },
  { label: copy.techMarquee.kunpeng, Icon: IconKunpeng },
  { label: copy.techMarquee.aiSecurity, Icon: IconAiSecurity },
  { label: 'Agent / RAG', Icon: IconAgentRag },
  { label: copy.techMarquee.challengeCup, Icon: IconChallengeCup },
  { label: copy.techMarquee.innovation, Icon: IconNationalInnovation },
  { label: 'ISCC', Icon: IconIscc },
  { label: copy.techMarquee.outreach, Icon: IconOutreach },
  { label: copy.techMarquee.rootTech, Icon: IconRootTech },
  { label: copy.techMarquee.smartSecurity, Icon: IconSmartSecurity },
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
    <section
      aria-label={copy.techMarquee.label}
      className="brand-wall bg-night"
    >
      <BrandTrack />
    </section>
  )
}
