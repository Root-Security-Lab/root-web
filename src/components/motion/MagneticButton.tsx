import { useRef } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { useMagnetic } from '../../hooks/useMagnetic'

export function MagneticButton({
  strength,
  ...props
}: LinkProps & { strength?: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useMagnetic(ref, { strength })
  return <Link ref={ref} {...props} />
}
