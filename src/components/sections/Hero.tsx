import { TreeStage } from '../three/TreeStage'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { trackJoinCta } from '../../lib/analytics'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { IconAgent, IconChip, IconShield } from '../icons/BrandIcons'

const icons = [IconChip, IconAgent, IconShield]

export function Hero() {
  const [selected, setSelected] = useState(0)
  const reduced = usePrefersReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const { brand, headline, primaryCta, secondaryCta } = site.hero
  const direction = site.tech.items[selected]

  return (
    <section id="hero" className="root-hero bg-night text-paper">
      <div className="hero-intro motion-stagger">
        <p className="text-sm tracking-wider text-paper">{site.school}</p>
        <h1 className="font-display">
          <span>{brand.slice(0, 4)}</span>
          <span>{brand.slice(4)}</span>
        </h1>
        <p className="hero-summary text-paper">{headline}</p>
        <div className="hero-actions">
          <Link
            to={primaryCta.href}
            className="btn-press text-paper hover:text-fluoro"
            onClick={() => trackJoinCta('hero_primary_about')}
          >
            {primaryCta.label}
            <span aria-hidden>→</span>
          </Link>
          <Link
            to={secondaryCta.href + '#' + direction.id}
            className="btn-press text-paper hover:text-fluoro"
          >
            {secondaryCta.label}
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
      <div className="hero-demo">
        <div className="hero-viewport" ref={stage}>
          <div className="tree-stage" aria-hidden>
            <TreeStage mode={selected} running={visible && !reduced} />
          </div>
        </div>
        <div className="hero-toolbar">
          <div
            className="scene-picker"
            role="group"
            aria-label={site.tech.title}
          >
            {site.tech.items.map((item, index) => {
              const Icon = icons[index]
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected === index}
                  aria-label={item.title}
                  title={item.title}
                  onClick={() => setSelected(index)}
                >
                  <Icon className="size-[18px] shrink-0" />
                  <span>{item.title}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
