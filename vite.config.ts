import { campusBanner } from './scripts/campusBanner.ts'
import { localizedAssets } from './scripts/localizedAssets.ts'
import { publicMedia } from './scripts/publicMedia.ts'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project site: https://root-security-lab.github.io/root-web/
const base = process.env.VITE_BASE || '/root-web/'

export default defineConfig(({ command }) => ({
  // Vite accepts both forms when the serve base has no trailing slash.
  base:
    command === 'serve' && base.startsWith('/') && base !== '/'
      ? base.replace(/\/$/, '')
      : base,
  plugins: [
    react(),
    tailwindcss(),
    publicMedia(),
    campusBanner(),
    localizedAssets(),
  ],
  ssr: { noExternal: ['gsap', '@gsap/react'] },
}))
