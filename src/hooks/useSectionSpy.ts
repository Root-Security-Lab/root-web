import { useEffect, useState } from 'react'
import { homeRail } from '../content/homeRail'

const SECTION_IDS = homeRail.map((item) => item.id)

export function useSectionSpy() {
  const [activeId, setActiveId] = useState(SECTION_IDS[0] ?? 'hero')
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const marker = window.innerHeight * 0.32
      let current = SECTION_IDS[0] ?? 'hero'

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= marker) current = id
      }

      setActiveId(current)

      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return { activeId, progress, sectionIds: SECTION_IDS }
}
