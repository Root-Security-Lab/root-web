import { publicMedia } from './scripts/publicMedia.ts'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project site: https://root-security-lab.github.io/root-web/
const base = process.env.VITE_BASE || '/root-web/'

export default defineConfig({
  base,
  // Keep Vite's default exclusions and isolate the Worker's local bindings.
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key,p12,pfx,cer,der}',
        '.npmrc',
        '.yarnrc.yml',
        '**/.git/**',
        '**/worker/**',
        '.dev.vars*',
      ],
    },
  },
  plugins: [react(), tailwindcss(), publicMedia()],
  ssr: { noExternal: ['gsap', '@gsap/react'] },
})
