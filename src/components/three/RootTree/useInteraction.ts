import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { Group, ShaderMaterial, LineBasicMaterial } from 'three'

function ripple(material: ShaderMaterial, x: number, y: number) {
  const u = material.uniforms
  u.origin.value = [x * u.aspect.value, y]
  u.wave.value = 0
}

export function useInteraction(running: boolean, mode: number) {
  const lines = useRef<LineBasicMaterial>(null)
  const group = useRef<Group>(null)
  const material = useRef<ShaderMaterial>(null)
  const canvas = useThree((s) => s.gl.domElement)
  const invalidate = useThree((s) => s.invalidate)
  const pointer = useRef({ x: 0, y: 0, active: false })
  const spin = useRef({ angle: 0, velocity: 0, dragging: false })
  useEffect(() => {
    spin.current.angle = 0
    spin.current.velocity = 0
    if (material.current) {
      material.current.uniforms.wave.value = 20
      material.current.uniforms.cursor.value[2] = 0
    }
    if (group.current) group.current.rotation.set(0.12, 0, 0)
    invalidate()
  }, [mode, running, invalidate])
  useEffect(() => {
    if (!running) return
    const motion = spin.current
    let startX = 0,
      startY = 0,
      last = 0,
      stamp = 0
    let moved = false
    function beyondTap(e: PointerEvent) {
      return Math.hypot(e.clientX - startX, e.clientY - startY) >= 6
    }
    function leave() {
      pointer.current.active = false
    }
    function track(event: PointerEvent) {
      const bounds = canvas.getBoundingClientRect()
      pointer.current.x = (2 * (event.clientX - bounds.left)) / bounds.width - 1
      pointer.current.y = 1 - (2 * (event.clientY - bounds.top)) / bounds.height
      pointer.current.active = true
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return
      track(e)
      canvas.setPointerCapture(e.pointerId)
      motion.dragging = true
      motion.velocity = 0
      stamp = e.timeStamp
      startX = last = e.clientX
      startY = e.clientY
      moved = false
    }
    function drag(e: PointerEvent) {
      if (!e.isPrimary) return
      track(e)
      if (!motion.dragging) return
      if (!moved && !beyondTap(e)) return
      moved = true
      const change = ((e.clientX - last) * 6) / canvas.clientWidth
      motion.angle += change
      motion.velocity = Math.max(
        -5,
        Math.min(5, (change * 1000) / Math.max(8, e.timeStamp - stamp)),
      )
      last = e.clientX
      stamp = e.timeStamp
    }
    function up(e: PointerEvent) {
      if (!e.isPrimary || !motion.dragging) return
      if (e.pointerType === 'touch') leave()
      motion.dragging = false
      if (e.type !== 'pointerup' || e.timeStamp - stamp > 100)
        motion.velocity = 0
      if (
        e.type === 'pointerup' &&
        !moved &&
        !beyondTap(e) &&
        material.current
      ) {
        const bounds = canvas.getBoundingClientRect()
        ripple(
          material.current,
          (2 * (e.clientX - bounds.left)) / bounds.width - 1,
          1 - (2 * (e.clientY - bounds.top)) / bounds.height,
        )
      }
    }

    canvas.addEventListener('pointerleave', leave)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', drag)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('lostpointercapture', up)
    return () => {
      motion.dragging = false

      leave()
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', drag)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('lostpointercapture', up)
    }
  }, [canvas, running])
  useFrame((_, delta) => {
    if (!group.current || !material.current || !lines.current) return
    const dt = Math.min(delta, 0.08)
    const weights = material.current.uniforms.weights.value as number[]
    const blend = running ? 1 - Math.exp(-dt * 5) : 1
    for (let i = 0; i < weights.length; i++) {
      const goal = i === mode ? 1 : 0
      weights[i] =
        Math.abs(weights[i] - goal) < 0.001
          ? goal
          : weights[i] + (goal - weights[i]) * blend
    }
    lines.current.opacity = 0.115 * weights[0] ** 5
    if (!running) return
    const time = (material.current.uniforms.time.value += dt)
    const u = material.current.uniforms
    u.wave.value += dt * 1.7
    const cursor = u.cursor.value
    const { x, y, active } = pointer.current
    cursor[0] = x * u.aspect.value
    cursor[1] = y
    cursor[2] += ((active ? 1 : 0) - cursor[2]) * (1 - Math.exp(-dt * 12))
    const motion = spin.current
    if (!motion.dragging) {
      motion.angle += motion.velocity * dt
      motion.velocity *= Math.exp(-3.6 * dt)
    }
    const rotation = group.current.rotation
    const target =
      motion.angle + Math.sin(time * 0.22) * 0.21 + (active ? x * 0.52 : 0)
    rotation.y +=
      (target - rotation.y) * (1 - Math.exp(-dt * (motion.dragging ? 20 : 6)))
    rotation.x +=
      (0.12 - (active ? y * 0.19 : 0) - rotation.x) * (1 - Math.exp(-dt * 4))
  })
  return { group, material, lines }
}
