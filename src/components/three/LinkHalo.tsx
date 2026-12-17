import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, type ShaderMaterial } from 'three'

const vertexShader = `
  varying vec2 point;

  void main() {
    point = position.xy;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`

const fragmentShader = `
  uniform vec3 tint;
  uniform float progress;
  varying vec2 point;

  void main() {
    vec2 orbit = point / vec2(.82, .64);
    orbit.y += orbit.x * .31;
    float radius = length(orbit);
    float ring = 1. - smoothstep(.005, .035, abs(radius - 1.));
    float glow = exp(-16. * abs(radius - 1.));
    float angle = atan(orbit.y, orbit.x);
    float sweep = pow(max(0., cos(angle - progress * 6.283)), 7.);
    float edges = smoothstep(.26, .83, abs(point.x));
    float alpha = edges * (ring * .13 + glow * (.10 + sweep * .31));
    gl_FragColor = vec4(tint, alpha * smoothstep(0., .18, progress));
  }
`

function Halo() {
  const invalidate = useThree((state) => state.invalidate)
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      progress: { value: 0 },
      tint: {
        value: new Color(
          getComputedStyle(document.documentElement)
            .getPropertyValue('--fluoro')
            .trim(),
        ).convertLinearToSRGB(),
      },
    }),
    [],
  )

  useFrame((_, delta) => {
    const progress = material.current?.uniforms.progress
    if (!progress) return
    progress.value = Math.min(1, progress.value + Math.min(delta, 0.05))
    if (progress.value < 1) invalidate()
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        fragmentShader={fragmentShader}
        vertexShader={vertexShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

export function LinkHalo() {
  return (
    <Canvas dpr={1} frameloop="demand" gl={{ alpha: true, antialias: false }}>
      <Halo />
    </Canvas>
  )
}
