import { Component, lazy, Suspense, type ReactNode } from 'react'
import { useWebGL } from '../../hooks/useWebGL'
import { asset } from '../../lib/asset'

const RootTree = lazy(() =>
  import('./RootTree').then(({ RootTree }) => ({ default: RootTree })),
)

class SceneBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function TreeStage({
  running,
  mode = 0,
}: {
  running: boolean
  mode?: number
}) {
  const supported = useWebGL()
  return (
    <>
      <img
        src={asset('/media/root-tree.jpg')}
        className="tree-still"
        alt=""
        fetchPriority="high"
        width={1540}
        height={940}
      />
      {supported && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <RootTree mode={mode} running={running} />
          </Suspense>
        </SceneBoundary>
      )}
    </>
  )
}
