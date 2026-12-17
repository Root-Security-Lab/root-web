import { useRef } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { useCardTilt } from '../../hooks/useCardTilt'

export function TiltCard({
  maxTilt = 5,
  className = '',
  ...props
}: LinkProps & { maxTilt?: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useCardTilt(ref, { maxTilt })
  return (
    <Link
      ref={ref}
      data-tilt
      className={'tilt-card card-lift ' + className}
      {...props}
    />
  )
}
