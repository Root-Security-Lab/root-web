import { Canvas, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { AdditiveBlending, Color } from 'three'
import { growTree } from './geometry'
import { vertexShader, fragmentShader } from './shaders'
import { useInteraction } from './useInteraction'

type SceneProps = { running: boolean; mode?: number }

function Tree({ running, mode = 0 }: SceneProps) {
  const { group, material, lines } = useInteraction(running, mode)
  const data = useMemo(() => growTree(), [])
  const { width, height } = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)
  const colors = useMemo(() => {
    const css = getComputedStyle(document.documentElement)
    return {
      star: new Color(css.getPropertyValue('--star').trim()),
      blue: new Color(css.getPropertyValue('--signal-blue').trim()),
      ice: new Color(css.getPropertyValue('--fluoro').trim()),
    }
  }, [])
  const uniforms = useMemo(
    () => ({
      weights: { value: [1, 0, 0] },
      star: { value: colors.star },
      cursor: { value: [0, 0, 0] },
      origin: { value: [0, 0] },
      aspect: { value: width / height },
      time: { value: 0 },
      wave: { value: 20 },
      scale: { value: dpr * Math.max(0.65, height / 720) },
      blue: { value: colors.blue },
      ice: { value: colors.ice },
    }),
    [colors, dpr, height, width],
  )
  return (
    <group
      ref={group}
      rotation={[0.12, 0, 0]}
      scale={Math.min(1, (width / height) * 0.94)}
    >
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.lines, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          ref={lines}
          color={colors.blue}
          transparent
          opacity={0.115}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      <points
        onAfterRender={(renderer) => {
          const canvas = renderer.domElement
          if (
            !canvas.hasAttribute('data-rendered') &&
            !renderer.getContext().isContextLost()
          )
            canvas.setAttribute('data-rendered', '')
        }}
      >
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-signal"
            args={[data.signals, 3]}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  )
}

export function RootTree({ running, mode }: SceneProps) {
  return (
    <Canvas
      onCreated={({ gl }) => {
        const canvas = gl.domElement
        canvas.addEventListener('webglcontextlost', () =>
          canvas.removeAttribute('data-rendered'),
        )
      }}
      style={{ cursor: running ? 'grab' : 'auto' }}
      camera={{ position: [0, 0, 10], fov: 37 }}
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true }}
    >
      <Tree running={running} mode={mode} />
    </Canvas>
  )
}
