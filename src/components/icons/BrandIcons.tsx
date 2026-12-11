type IconProps = {
  className?: string
}

export function IconChip({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="7" y="7" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="10" y="10" width="4" height="4" fill="currentColor" />
      <path
        d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function IconAgent({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M5.5 19.5c1.4-3.2 3.7-4.8 6.5-4.8s5.1 1.6 6.5 4.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M16.5 7.2 19 5.5M7.5 7.2 5 5.5M12 3.2V1.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="19" cy="5.2" r="1.1" fill="currentColor" />
      <circle cx="5" cy="5.2" r="1.1" fill="currentColor" />
    </svg>
  )
}

export function IconShield({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3.2 19 6v5.2c0 4.4-2.9 7.4-7 8.8-4.1-1.4-7-4.4-7-8.8V6l7-2.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m8.8 12.1 2.2 2.2 4.2-4.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconTrophy({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M8 4h8v4.5c0 2.6-1.8 4.5-4 4.5s-4-1.9-4-4.5V4Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M8 6H5.5A2.5 2.5 0 0 0 8 8.5M16 6h2.5A2.5 2.5 0 0 1 16 8.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 13v3M9 20h6M10 16h4v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function IconRocket({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M14.2 4.5c2.8.4 5 2.6 5.4 5.4-2.1 3.7-5.7 7.1-8.7 8.7l-3.1-3.1c1.6-3 5-6.6 8.7-8.7Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="14.2" cy="9.8" r="1.4" fill="currentColor" />
      <path d="m7.8 15.5-2.4 4.1 4.1-2.4M9.2 11.8 6.5 9.1M14.9 17.5l-2.7-2.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconLock({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M8.2 9.2V7.1a3.8 3.8 0 0 1 7.6 0v2.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="butt"
      />
      <path
        d="M6.8 9.2h10.4c.9 0 1.6.7 1.6 1.6v4.2a5.2 5.2 0 0 1-10.4 0V10.8c0-.9.7-1.6 1.6-1.6Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12.2" r="1.15" className="fill-paper dark:fill-night" fill="#f2f0e9" />
      <path
        d="M12 14.2v2.1M9.6 14v1.8l-1.5 1.5M14.4 14v1.8l1.5 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      <rect x="6.7" y="18.5" width="2" height="2" stroke="currentColor" strokeWidth="1.2" />
      <rect x="11" y="19.2" width="2" height="2" stroke="currentColor" strokeWidth="1.2" />
      <rect x="15.3" y="18.5" width="2" height="2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function IconRoot({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M8.4 8.6V6.8a3.6 3.6 0 0 1 7.2 0v1.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="butt"
      />
      <path
        d="M7 8.6h10c.8 0 1.5.7 1.5 1.5v3.6a5 5 0 0 1-10 0V10.1c0-.8.7-1.5 1.5-1.5Z"
        fill="currentColor"
      />
      <circle cx="12" cy="11.4" r="1.05" fill="#f2f0e9" />
      <path d="M12 13.4V18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      <path d="M10.2 13.2 8 15.4V17M13.8 13.2 16 15.4V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <rect x="6.6" y="17.2" width="2.2" height="2.2" stroke="currentColor" strokeWidth="1.2" />
      <rect x="10.9" y="18.4" width="2.2" height="2.2" stroke="currentColor" strokeWidth="1.2" />
      <rect x="15.2" y="17.2" width="2.2" height="2.2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function IconCpu({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="currentColor" />
      <path d="M9 2.8v3.2M15 2.8v3.2M9 18v3.2M15 18v3.2M2.8 9H6M2.8 15H6M18 9h3.2M18 15h3.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconBook({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15.5H7A2.5 2.5 0 0 0 4.5 21V5.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7 3v15.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function IconSpark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3.5 13.7 9l5.3 1.3-4.2 3.7 1.3 5.5L12 16.8 7.9 19.5l1.3-5.5L5 10.3 10.3 9 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconOs({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="3.5" y="5" width="17" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 20h8M12 17v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M7 9h4M7 12h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
