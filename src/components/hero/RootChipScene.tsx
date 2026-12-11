import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

const NIGHT = '#0B0B0B'
const FOREST = '#3A3A38'
const FLUORO = '#5BFFC5'
const EMBER = '#D4CFC4'

type RootChipSceneProps = {
  active: boolean
  enableBloom: boolean
  dpr: number | [number, number]
}

function makeRootCurve(seed: number, side: number): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(side * 0.2, -0.45, seed * 0.1),
    new THREE.Vector3(side * 0.55, -1.05, seed * 0.22),
    new THREE.Vector3(side * 0.85, -1.7, seed * 0.06),
    new THREE.Vector3(side * (0.5 + seed * 0.25), -2.45, -seed * 0.14),
  ])
}

function TubePath({
  curve,
  color,
  radius = 0.035,
  emissiveIntensity = 0.35,
}: {
  curve: THREE.CatmullRomCurve3
  color: string
  radius?: number
  emissiveIntensity?: number
}) {
  const geometry = useMemo(
    () => new THREE.TubeGeometry(curve, 72, radius, 10, false),
    [curve, radius],
  )

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        roughness={0.35}
        metalness={0.45}
      />
    </mesh>
  )
}

function PulseDot({
  curve,
  speed,
  active,
  color,
}: {
  curve: THREE.CatmullRomCurve3
  speed: number
  active: boolean
  color: string
}) {
  const ref = useRef<THREE.Mesh>(null)
  const t = useRef(Math.random())

  useFrame((_, delta) => {
    if (!ref.current || !active) return
    t.current = (t.current + delta * speed) % 1
    ref.current.position.copy(curve.getPointAt(t.current))
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.07, 14, 14]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={2.2}
        toneMapped={false}
      />
    </mesh>
  )
}

function ChipCore({ active }: { active: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  useFrame(({ clock }) => {
    if (!active) return
    const beat = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.6)
    if (coreRef.current) {
      const mat = coreRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 1.6 + beat * 1.8
      coreRef.current.scale.setScalar(1 + beat * 0.08)
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.28 + beat * 0.35
      glowRef.current.scale.setScalar(1.1 + beat * 0.35)
    }
    if (lightRef.current) {
      lightRef.current.intensity = 2.2 + beat * 2.4
    }
  })

  return (
    <group position={[0, 0.72, 0]}>
      <mesh>
        <boxGeometry args={[1.05, 0.22, 1.05]} />
        <meshStandardMaterial color={FOREST} roughness={0.32} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.78, 0.08, 0.78]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh ref={coreRef} position={[0, 0.16, 0]}>
        <boxGeometry args={[0.48, 0.14, 0.48]} />
        <meshStandardMaterial
          color={EMBER}
          emissive={EMBER}
          emissiveIntensity={2.4}
          toneMapped={false}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
      <mesh ref={glowRef} position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshBasicMaterial
          color={EMBER}
          transparent
          opacity={0.4}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0.35, 0.4]}
        color={EMBER}
        intensity={3.5}
        distance={7}
        decay={2}
      />
      {[
        [-0.58, 0, 0, 0],
        [0.58, 0, 0, 0],
        [0, 0, -0.58, Math.PI / 2],
        [0, 0, 0.58, Math.PI / 2],
      ].map(([x, y, z, rot], i) => (
        <mesh
          key={i}
          position={[x, y, z] as [number, number, number]}
          rotation={[0, rot as number, 0]}
        >
          <boxGeometry args={[0.12, 0.08, 0.28]} />
          <meshStandardMaterial color={FOREST} metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

function SideTraces({ active }: { active: boolean }) {
  const left = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.55, 0.72, 0),
        new THREE.Vector3(-1.15, 0.78, 0.08),
        new THREE.Vector3(-1.75, 0.62, 0),
      ]),
    [],
  )
  const right = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.55, 0.72, 0),
        new THREE.Vector3(1.15, 0.78, -0.08),
        new THREE.Vector3(1.75, 0.62, 0),
      ]),
    [],
  )

  return (
    <group>
      <TubePath curve={left} color={FLUORO} radius={0.034} emissiveIntensity={0.95} />
      <TubePath curve={right} color={FLUORO} radius={0.034} emissiveIntensity={0.95} />
      {([-1.75, 1.75] as const).map((x) => (
        <mesh key={x} position={[x, 0.62, 0]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial
            color={FLUORO}
            emissive={FLUORO}
            emissiveIntensity={active ? 1.8 : 0.5}
            toneMapped={false}
          />
        </mesh>
      ))}
      <PulseDot curve={left} speed={0.45} active={active} color={EMBER} />
      <PulseDot curve={right} speed={0.38} active={active} color={EMBER} />
    </group>
  )
}

function RootSystem({ active }: { active: boolean }) {
  const roots = useMemo(
    () => [
      { curve: makeRootCurve(0.2, -1), color: FOREST, radius: 0.058 },
      { curve: makeRootCurve(0.55, -0.55), color: FLUORO, radius: 0.032 },
      { curve: makeRootCurve(0.12, 0.15), color: FOREST, radius: 0.05 },
      { curve: makeRootCurve(0.7, 0.7), color: FLUORO, radius: 0.03 },
      { curve: makeRootCurve(0.35, 1.05), color: FOREST, radius: 0.056 },
      { curve: makeRootCurve(0.9, -0.2), color: EMBER, radius: 0.024 },
    ],
    [],
  )

  return (
    <group>
      {roots.map((root, i) => (
        <group key={i}>
          <TubePath
            curve={root.curve}
            color={root.color}
            radius={root.radius}
            emissiveIntensity={
              root.color === EMBER ? 1.1 : root.color === FLUORO ? 0.75 : 0.2
            }
          />
          {root.color === FLUORO || root.color === EMBER ? (
            <PulseDot
              curve={root.curve}
              speed={0.28 + i * 0.05}
              active={active}
              color={root.color === EMBER ? EMBER : FLUORO}
            />
          ) : null}
        </group>
      ))}
    </group>
  )
}

function OrbitSparks({ active }: { active: boolean }) {
  const group = useRef<THREE.Group>(null)
  const sparks = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        radius: 1.1 + (i % 3) * 0.22,
        speed: 0.35 + (i % 4) * 0.12,
        phase: (i / 10) * Math.PI * 2,
        y: 0.35 + (i % 5) * 0.12,
        color: i % 3 === 0 ? EMBER : FLUORO,
      })),
    [],
  )

  useFrame(({ clock }) => {
    if (!group.current || !active) return
    const t = clock.elapsedTime
    group.current.children.forEach((child, i) => {
      const s = sparks[i]
      if (!s) return
      const a = s.phase + t * s.speed
      child.position.set(Math.cos(a) * s.radius, s.y + Math.sin(t * 1.4 + i) * 0.08, Math.sin(a) * s.radius * 0.55)
    })
  })

  return (
    <group ref={group}>
      {sparks.map((s, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial
            color={s.color}
            emissive={s.color}
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function ParallaxRig({
  active,
  children,
}: {
  active: boolean
  children: ReactNode
}) {
  const group = useRef<THREE.Group>(null)
  const target = useRef({ x: 0, y: 0 })

  useFrame((state) => {
    if (!group.current) return
    if (active) {
      target.current.x = state.pointer.x * 0.28
      target.current.y = state.pointer.y * 0.14
    } else {
      target.current.x *= 0.9
      target.current.y *= 0.9
    }
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      target.current.x,
      0.07,
    )
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      -target.current.y,
      0.07,
    )
  })

  return <group ref={group}>{children}</group>
}

function SceneContent({
  active,
  enableBloom,
}: {
  active: boolean
  enableBloom: boolean
}) {
  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, 5.5, 13]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3.5, 5, 2]} intensity={0.7} color="#f2f0e9" />
      <pointLight position={[1.2, 1.4, 2]} intensity={1.4} color={EMBER} distance={8} />
      <pointLight position={[-1.6, 0.6, 1.2]} intensity={0.9} color={FLUORO} distance={6} />

      <ParallaxRig active={active}>
        <Float
          speed={active ? 1.4 : 0}
          rotationIntensity={active ? 0.22 : 0}
          floatIntensity={active ? 0.4 : 0}
        >
          <group position={[0.55, 0.15, 0]} scale={1.25}>
            <ChipCore active={active} />
            <SideTraces active={active} />
            <RootSystem active={active} />
            <OrbitSparks active={active} />
          </group>
        </Float>
      </ParallaxRig>

      {enableBloom ? (
        <EffectComposer>
          <Bloom
            intensity={1.15}
            luminanceThreshold={0.18}
            luminanceSmoothing={0.55}
            mipmapBlur
          />
        </EffectComposer>
      ) : null}
    </>
  )
}

export function RootChipScene({ active, enableBloom, dpr }: RootChipSceneProps) {
  return (
    <Canvas
      aria-hidden
      dpr={dpr}
      frameloop={active ? 'always' : 'demand'}
      camera={{ position: [0.2, 0.15, 4.6], fov: 40 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ invalidate }) => {
        if (!active) invalidate()
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <SceneContent active={active} enableBloom={enableBloom} />
    </Canvas>
  )
}
