type IconProps = {
  className?: string
}

/** Monochrome marks for the home brand wall (currentColor). */

export function IconOpenEuler({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="12"
          cy="5.2"
          rx="2.1"
          ry="3.4"
          fill="currentColor"
          opacity="0.9"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  )
}

export function IconKylin({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.2 14.2c1.1 1.6 2.5 2.4 3.8 2.4s2.7-.8 3.8-2.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9.2 7.6 12 5.4l2.8 2.2M10.4 10.2h3.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.6" cy="11.6" r="0.9" fill="currentColor" />
      <circle cx="14.4" cy="11.6" r="0.9" fill="currentColor" />
    </svg>
  )
}

export function IconHarmonyOS({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="11" r="5.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7.2 17.6h9.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="11" r="1.5" fill="currentColor" />
    </svg>
  )
}

export function IconKunpeng({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M4.5 13.5c2.8-1.2 5.2-4.6 6.2-7.4 1.4 2.2 3.2 4.1 5.8 5.2-2.1 1.1-3.5 2.8-4.1 5.1-.9-1.5-2.4-2.5-4.3-2.9-1.3-.3-2.5 0-3.6 0Z"
        fill="currentColor"
      />
      <path
        d="M14.2 8.2c1.5-.8 3.2-1.1 5.3-.8-.8 1.8-2.1 3.1-3.9 3.9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="9.4" r="0.85" fill="#0b0b0b" opacity="0.55" />
    </svg>
  )
}

export function IconAiSecurity({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3.2 19 6v5.2c0 4.4-2.9 7.4-7 8.8-4.1-1.4-7-4.4-7-8.8V6l7-2.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 12.2h1.4l.7-2.2.7 2.2H13.4M8.8 14.4h6.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconAgentRag({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M6 18.5c1.2-2.8 3.3-4.2 6-4.2s4.8 1.4 6 4.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M16.8 6.8 19 5.2M7.2 6.8 5 5.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="4.5" y="11.5" width="3.2" height="2.2" rx="0.5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="16.3" y="11.5" width="3.2" height="2.2" rx="0.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export function IconChallengeCup({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M8 4h8v4.2c0 2.5-1.8 4.3-4 4.3s-4-1.8-4-4.3V4Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 6H5.6A2.4 2.4 0 0 0 8 8.4M16 6h2.4A2.4 2.4 0 0 1 16 8.4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 12.5V15M9.2 19.5h5.6M10.2 15.2h3.6v1.8a1 1 0 0 1-1 1h-1.6a1 1 0 0 1-1-1v-1.8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconNationalInnovation({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 4.2 13.4 9l4.9.4-3.8 3.2 1.2 4.8L12 14.8 7.3 17.4l1.2-4.8-3.8-3.2L9.6 9 12 4.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11.2" r="1.3" fill="currentColor" />
    </svg>
  )
}

export function IconIscc({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10V7.6a4 4 0 0 1 8 0V10" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m9.2 15.2 1.8 1.8 3.8-3.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconOutreach({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M4.5 5.6A2.4 2.4 0 0 1 6.9 3.2H19v15.2H6.9A2.4 2.4 0 0 0 4.5 20.8V5.6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7 3.2v15.2M10.2 8h5.6M10.2 11.2h4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function IconRootTech({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="8" y="4.5" width="8" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.6" />
      <rect x="10.4" y="6.9" width="3.2" height="3.2" rx="0.5" fill="currentColor" />
      <path
        d="M12 12.5v4.2M9.4 14.2 7.2 16.8M14.6 14.2l2.2 2.6M10.4 17.8H7M13.6 17.8H17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <rect x="5.8" y="17.4" width="2" height="2" stroke="currentColor" strokeWidth="1.2" />
      <rect x="11" y="18.2" width="2" height="2" stroke="currentColor" strokeWidth="1.2" />
      <rect x="16.2" y="17.4" width="2" height="2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function IconSmartSecurity({ className }: IconProps) {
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

export function IconSchool({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="m3.5 10 8.5-5 8.5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 11.2V17c0 .8 2.7 2.2 6 2.2s6-1.4 6-2.2v-5.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 12v7.2M19.2 10.5v4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function IconOpenAtom({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <ellipse
        cx="12"
        cy="12"
        rx="8.2"
        ry="3.4"
        stroke="currentColor"
        strokeWidth="1.5"
        transform="rotate(60 12 12)"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="8.2"
        ry="3.4"
        stroke="currentColor"
        strokeWidth="1.5"
        transform="rotate(-60 12 12)"
      />
      <ellipse cx="12" cy="12" rx="8.2" ry="3.4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
