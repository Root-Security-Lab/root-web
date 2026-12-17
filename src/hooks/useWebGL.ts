import { useEffect, useState } from 'react'

export function useWebGL() {
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    const context = document.createElement('canvas').getContext('webgl2')
    if (context) {
      context.getExtension('WEBGL_lose_context')?.loseContext()
      setSupported(true)
    }
  }, [])

  return supported
}
