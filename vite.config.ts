import { campusBanner } from './scripts/campusBanner.ts'
import { localizedAssets } from './scripts/localizedAssets.ts'
import { publicMedia } from './scripts/publicMedia.ts'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'

// GitHub Pages project site: https://root-security-lab.github.io/root-web/
const base = process.env.VITE_BASE || '/root-web/'

// Vite handles "/" but otherwise rejects a project URL missing its last slash.
function redirectProjectRoot({
  config,
  middlewares,
}: ViteDevServer | PreviewServer) {
  const root = config.base
  if (root === '/') return
  middlewares.use((req, res, next) => {
    const url = req.url ?? ''
    if (
      (req.method !== 'GET' && req.method !== 'HEAD') ||
      url.split('?', 1)[0] !== root.slice(0, -1)
    )
      return next()
    res.writeHead(302, { Location: root + url.slice(root.length - 1) })
    res.end()
  })
}

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    publicMedia(),
    campusBanner(),
    localizedAssets(),
    {
      name: 'project-root-redirect',
      configureServer: redirectProjectRoot,
      configurePreviewServer: redirectProjectRoot,
    },
  ],
  ssr: { noExternal: ['gsap', '@gsap/react'] },
})
