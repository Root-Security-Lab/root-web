import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { site } from '../../content/site'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { asset } from '../../lib/asset'
import '../../styles/footer-mark.css'

type Pulse = 'short' | 'long'

const sequences: readonly (readonly Pulse[])[] = [
  ['short', 'long', 'short', 'short'],
  ['long', 'short', 'short', 'long'],
  ['short', 'short', 'long', 'long', 'short'],
]

const badge = asset('/brand/logo-circle.svg')
const copy = site.home.footerMark
const treeDuration = 3500
const timing = { '--echo-tree-duration': treeDuration + 'ms' } as CSSProperties

function EchoTree() {
  return (
    <svg
      className="footer-echo-tree"
      viewBox="0 0 112 118"
      aria-hidden
      fill="none"
    >
      <g className="footer-echo-tree-trunk">
        <path
          pathLength="1"
          d="M56 109 C55 92 53 72 55 55 C56 40 63 29 60 16"
        />
        <path
          pathLength="1"
          d="M56 109 Q47 109 36 116 M56 109 Q65 110 76 116"
        />
      </g>
      <g className="footer-echo-tree-branches">
        <path
          pathLength="1"
          d="M54 79 Q44 64 35 59 T20 40 M55 67 Q62 57 74 51 T91 31 M56 55 Q52 45 41 37 T30 20 M59 43 Q64 34 73 27 T79 13 M60 28 Q54 20 50 7"
        />
      </g>
      <g className="footer-echo-tree-twigs">
        <path
          pathLength="1"
          d="M35 59 Q23 57 12 49 M30 53 Q27 44 29 35 M22 44 Q14 42 8 33 M73 51 Q83 56 99 44 M83 44 Q82 36 81 29 M90 34 Q99 29 103 22 M43 38 Q31 37 24 30 M35 29 Q37 22 36 15 M70 30 Q75 33 84 31 M76 23 Q86 21 91 16 M58 18 Q63 13 64 5"
        />
      </g>
      <g className="footer-echo-tree-leaves">
        {[
          [12, 49],
          [8, 33],
          [29, 35],
          [20, 40],
          [24, 30],
          [30, 20],
          [36, 15],
          [50, 7],
          [60, 16],
          [64, 5],
          [79, 13],
          [91, 16],
          [103, 22],
          [99, 44],
          [91, 31],
          [81, 29],
          [84, 31],
        ].map(([x, y]) => (
          <circle key={x + ':' + y} cx={x} cy={y} r="1.65" />
        ))}
      </g>
    </svg>
  )
}

export function FooterMark({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  const pressedAt = useRef<number | null>(null)
  const lastTap = useRef(0)
  const count = useRef(0)
  const [opened, setOpened] = useState(false)
  const [round, setRound] = useState(0)
  const [playback, setPlayback] = useState(0)
  const [pulse, setPulse] = useState<Pulse | null>(null)
  const [played, setPlayed] = useState<number | null>(null)
  const [reply, setReply] = useState<Pulse[]>([])
  const target = sequences[round]
  const playing = opened && !reduced && played !== playback
  const done = reply.length === target.length
  const matched = done && reply.every((value, index) => value === target[index])
  const retrying = done && !matched

  useEffect(() => {
    if (!opened || !done) return
    const timer = window.setTimeout(
      () => {
        setReply([])
        setPulse(null)
        if (matched) {
          setOpened(false)
          setRound((current) => (current + 1) % sequences.length)
        } else {
          setPlayback((current) => current + 1)
        }
      },
      matched ? (reduced ? 750 : treeDuration) : 620,
    )
    return () => window.clearTimeout(timer)
  }, [done, matched, opened, reduced])

  useEffect(() => {
    if (!opened || reduced) return
    let offset = 320
    const timers = target.flatMap((value) => {
      const start = offset
      const end = start + (value === 'short' ? 190 : 560)
      offset = end + 220
      return [
        window.setTimeout(() => setPulse(value), start),
        window.setTimeout(() => setPulse(null), end),
      ]
    })
    timers.push(window.setTimeout(() => setPlayed(playback), offset))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [opened, playback, reduced, target])

  function send(value: Pulse) {
    if (playing || done) return
    setReply((current) =>
      current.length < target.length ? [...current, value] : current,
    )
  }

  function tap(keyboard: boolean) {
    const now = performance.now()
    const duration =
      !keyboard && pressedAt.current !== null ? now - pressedAt.current : 0
    pressedAt.current = null
    if (opened) {
      send(duration >= 350 ? 'long' : 'short')
      return
    }
    if (!keyboard && now - lastTap.current > 2400) count.current = 0
    lastTap.current = now
    count.current++
    if (count.current < 3) return
    count.current = 0
    setReply([])
    setPulse(null)
    setPlayback((current) => current + 1)
    setOpened(true)
  }

  return (
    <div className="flex w-fit items-center gap-3">
      <button
        id="footer-mark"
        type="button"
        className="footer-echo-trigger"
        style={timing}
        aria-label={opened ? site.brand : copy.trigger}
        aria-describedby={opened ? 'footer-echo-instruction' : undefined}
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0)
            pressedAt.current = performance.now()
        }}
        onPointerCancel={() => {
          pressedAt.current = null
        }}
        onClick={(event) => tap(event.detail === 0)}
        onKeyDown={(event) => {
          if (!opened) return
          if (event.key === 'Escape') {
            event.preventDefault()
            setOpened(false)
          }
          if (event.key === 'Enter' && event.shiftKey) {
            event.preventDefault()
            if (!event.repeat) send('long')
          }
        }}
        data-open={opened}
        data-signal={playing && pulse !== null}
        data-retrying={opened && retrying}
        data-synced={opened && matched}
      >
        <img
          className="size-9 rounded-full"
          src={badge}
          alt=""
          width={36}
          height={36}
        />
        {opened && (
          <svg
            className="footer-echo-circuit"
            viewBox="310 360 580 860"
            aria-hidden
            fill="none"
          >
            <path
              className="footer-echo-shackle"
              d="M498 588 V510 A102 102 0 0 1 702 510 V588"
              strokeWidth="44"
            />
            <path
              className="footer-echo-lock"
              fillRule="evenodd"
              d="M465 580 H735 Q763 580 763 608 V706 A163 163 0 0 1 437 706 V608 Q437 580 465 580 Z M600 644 A32 32 0 0 1 620 701 L628 764 H572 L580 701 A32 32 0 0 1 600 644 Z"
            />
            <path
              className="footer-echo-wire"
              d="M514 836 V918 L456 976 H362 M556 856 V966 L484 1038 V1118 M600 864 V1174 M644 856 V966 L716 1038 V1118 M686 836 V918 L744 976 H838"
              strokeWidth="29"
            />
            {[
              [362, 976],
              [484, 1118],
              [600, 1174],
              [716, 1118],
              [838, 976],
            ].map(([x, y]) => (
              <rect
                className="footer-echo-pad"
                key={x}
                x={x - 24}
                y={y - 24}
                width="48"
                height="48"
                strokeWidth="16"
              />
            ))}
          </svg>
        )}
        {opened && matched && <EchoTree />}
        {opened && !done && reply.length > 0 && (
          <span key={reply.length} className="footer-echo-glint" aria-hidden />
        )}
        {opened && reduced && !done && (
          <span className="footer-echo-static" aria-hidden>
            {target.map((value, index) => (
              <span
                key={index}
                data-long={value === 'long'}
                data-sent={index < reply.length}
              />
            ))}
          </span>
        )}
      </button>
      {children}
      {opened && (
        <span id="footer-echo-instruction" className="sr-only">
          {copy.instruction}
        </span>
      )}
      <span className="sr-only" role="status">
        {opened &&
          (matched
            ? copy.confirm
            : retrying
              ? copy.retry
              : !playing && target.map((value) => copy[value]).join('，'))}
      </span>
    </div>
  )
}
