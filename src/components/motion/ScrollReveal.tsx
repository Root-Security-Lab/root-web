import { useRef, type HTMLAttributes } from 'react'
import {
  useScrollReveal,
  type ScrollRevealOptions,
} from '../../hooks/useScrollReveal'

export function ScrollReveal({
  stagger,
  y,
  duration,
  start,
  self,
  itemSelector = ':scope > *',
  ...props
}: ScrollRevealOptions & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  useScrollReveal(ref, { stagger, y, duration, start, self, itemSelector })
  return <div ref={ref} {...props} />
}
