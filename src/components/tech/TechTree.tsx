import { TreeStage } from '../three/TreeStage'
import { useLocation } from 'react-router-dom'
import { useEffect, useId, useRef, useState } from 'react'
import { site } from '../../content/site'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { IconAgent, IconChip, IconShield } from '../icons/BrandIcons'

const icons = [IconChip, IconAgent, IconShield]

function TreeRoot() {
  const reduced = usePrefersReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="tech-root" aria-hidden ref={root}>
      <div className="tech-canopy">
        <TreeStage running={visible && !reduced} />
      </div>
    </div>
  )
}

type Direction = (typeof site.tech.items)[number]

function Branch({ item, index }: { item: Direction; index: number }) {
  const { hash } = useLocation()
  const [activeHash, setActiveHash] = useState('')
  useEffect(() => setActiveHash(hash), [hash])
  const [open, setOpen] = useState(true)
  const id = useId()
  const Icon = icons[index] ?? IconChip
  return (
    <li
      id={item.id}
      data-selected={activeHash === '#' + item.id}
      className="tech-branch"
    >
      <div className="tech-wire" aria-hidden>
        <span />
      </div>
      <h2>
        <button
          type="button"
          className="tech-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <span className="tech-icon">
            <Icon className="size-6" />
          </span>
          <span>{item.title}</span>
          <svg
            className="tech-chevron"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden
          >
            <path d="M4 7l5 5 5-5" />
          </svg>
        </button>
      </h2>
      <div className="tech-topics" id={id} inert={!open}>
        <ul>
          {item.topics.map(({ label, detail }) => (
            <li key={label}>
              <span className="tech-terminal" aria-hidden />
              <span className="font-display font-semibold">{label}</span>
              <span className="text-sm text-mist">{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

export function TechTree() {
  return (
    <div className="tech-tree">
      <TreeRoot />
      <ul className="tech-branches">
        {site.tech.items.map((item, index) => (
          <Branch key={item.title} item={item} index={index} />
        ))}
      </ul>
    </div>
  )
}
