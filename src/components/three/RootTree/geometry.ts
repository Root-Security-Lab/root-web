import { CatmullRomCurve3, Vector3 } from 'three'

export function growTree() {
  let seed = 7327
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const noise = () => random() * 2 - 1
  const positions: number[] = []
  const signals: number[] = []
  const lines: number[] = []
  const V = Vector3
  function point(p: Vector3, size: number, power: number, phase: number) {
    positions.push(p.x, p.y, p.z)
    signals.push(size, power, phase)
  }
  function strand(path: Vector3[], phase: number, power: number) {
    const curve = new CatmullRomCurve3(path)
    const steps = Math.ceil(curve.getLength() * 36)
    let last = path[0]
    for (let i = 1; i <= steps; i++) {
      const p = curve.getPoint(i / steps)
      lines.push(last.x, last.y, last.z, p.x, p.y, p.z)
      point(p, random() < 0.025 ? 5 : 1.7, power, phase + i / steps)
      last = p
    }
  }
  // Fibres twist around a shared trunk, then fan into individual boughs.
  for (let b = 0; b < 26; b++) {
    const a = b * 2.4
    const radius = Math.sqrt((b + 0.5) / 26)
    const x = Math.cos(a) * radius * 2.9
    const z = Math.sin(a) * radius * 2
    const y = 2.32 - radius * radius * 1.55 + noise() * 0.25
    const bend = noise() * 0.26
    for (let j = 0; j < 10; j++) {
      const t = a + noise() * 0.45
      const r = 0.09 + random() * 0.18
      const tip = new V(
        x + noise() * 0.47,
        y + noise() * 0.29,
        z + noise() * 0.48,
      )
      const fork = new V(
        x * 0.58 + bend + noise() * 0.13,
        y * 0.51 - 0.02 + noise() * 0.16,
        z * 0.54,
      )
      strand(
        [
          new V(Math.cos(t - 2) * r * 2, -1.57, Math.sin(t - 2) * r * 2),
          new V(Math.cos(t - 1) * r - 0.08, -1.14, Math.sin(t - 1) * r),
          new V(Math.cos(t) * r + 0.04, -0.66, Math.sin(t) * r),
          new V(
            x * 0.23 + bend * 0.4 + noise() * 0.06,
            -0.36 + y * 0.21 + noise() * 0.1,
            z * 0.29,
          ),
          fork,
          new V(
            tip.x * 0.8 + noise() * 0.14,
            y * 0.71 + noise() * 0.2,
            tip.z * 0.87,
          ),
          tip,
        ],
        b * 0.31,
        0.31 + random() * 0.5,
      )
      for (let k = 0; k < 6; k++) {
        const end = tip
          .clone()
          .add(new V(noise() * 0.32, noise() * 0.29 + 0.12, noise() * 0.38))
        strand(
          [
            k < 2 ? fork : tip,
            tip
              .clone()
              .lerp(end, 0.55)
              .add(new V(noise() * 0.1, noise() * 0.09, 0)),
            end,
          ],
          random(),
          0.36,
        )
        for (let n = 0; n < 36; n++) {
          const spread = random() ** 1.6 * 0.4 + 0.04
          point(
            end
              .clone()
              .add(
                new V(
                  noise() * spread,
                  noise() * spread * 0.72,
                  noise() * spread,
                ),
              ),
            random() < 0.022 ? 6 : 1 + random() * 2.4,
            0.28 + random() * 0.72,
            random(),
          )
        }
      }
    }
    for (let j = 0; j < 9; j++) {
      const t = a + noise() * 0.16
      const reach = 2 + random() * 3.8
      const path = []
      for (let i = 0; i < 10; i++) {
        const d = i / 9
        const w = t + Math.sin(d * 7 + a) * 0.14
        const l = 0.13 + reach * d * d
        path.push(
          new V(
            Math.cos(w) * l,
            -1.13 - 0.57 * (1 - Math.exp(-d * 6)) - d * 0.28 + noise() * 0.066,
            Math.sin(w) * l,
          ),
        )
      }
      strand(path, random(), 0.58)
    }
  }
  for (let i = 0; i < 1900; i++) {
    point(
      new V(noise() * 5, noise() * 3.6, noise() * 3),
      random() < 0.04 ? 5 : random() * 2.5,
      random() * 0.68,
      random(),
    )
  }
  return {
    positions: new Float32Array(positions),
    signals: new Float32Array(signals),
    lines: new Float32Array(lines),
  }
}
