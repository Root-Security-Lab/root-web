import {
  Suspense,
  lazy,
  useMemo,
  type ComponentType,
  type ReactNode,
} from 'react'
import { useInViewOnce } from '../../hooks/useInViewOnce'

type LazySectionProps = {
  factory: () => Promise<{ default: ComponentType }>
  fallback?: ReactNode
  minHeight?: string
}

export function LazySection({
  factory,
  fallback,
  minHeight = '48vh',
}: LazySectionProps) {
  const { ref, visible } = useInViewOnce<HTMLDivElement>('280px 0px')
  const Section = useMemo(() => lazy(factory), [factory])

  return (
    <div ref={ref} style={{ minHeight: visible ? undefined : minHeight }}>
      {visible ? (
        <Suspense fallback={fallback ?? <SectionSkeleton minHeight={minHeight} />}>
          <Section />
        </Suspense>
      ) : (
        fallback ?? <SectionSkeleton minHeight={minHeight} />
      )}
    </div>
  )
}

function SectionSkeleton({ minHeight }: { minHeight: string }) {
  return (
    <div
      className="animate-pulse bg-[color-mix(in_oklab,var(--paper-deep)_55%,transparent)]"
      style={{ minHeight }}
      aria-hidden
    />
  )
}
