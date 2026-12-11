type SectionBridgeProps = {
  from: 'paper' | 'paper-deep' | 'night' | 'night-soft'
  to: 'paper' | 'paper-deep' | 'night' | 'night-soft'
}

const tones: Record<SectionBridgeProps['from'], string> = {
  paper: '#F2F0E9',
  'paper-deep': '#E6E2D8',
  night: '#0B0B0B',
  'night-soft': '#161616',
}

export function SectionBridge({ from, to }: SectionBridgeProps) {
  const start = tones[from]
  const end = tones[to]

  return (
    <div className="relative h-16 md:h-24" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${start} 0%, ${end} 100%)`,
        }}
      />
      <svg
        className="absolute inset-x-0 bottom-0 h-10 w-full md:h-14"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
      >
        <path
          d="M0 28 C 240 68, 480 0, 720 28 C 960 56, 1200 8, 1440 36 L1440 80 L0 80 Z"
          fill={end}
        />
      </svg>
    </div>
  )
}
