import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import type { Plugin } from 'vite'

const source = 'west-lab.webp'
const widths = [768, 1440] as const
const filename = (width: number) => 'west-lab-' + width + '.webp'

export function campusBanner(): Plugin {
  let input: string
  function render(width: number) {
    return sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 76 })
      .toBuffer()
  }
  return {
    name: 'campus-banner',
    apply: (_config, { isSsrBuild }) => !isSsrBuild,
    configResolved(config) {
      input = join(config.publicDir, 'media', source)
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = new URL(req.url || '/', 'http://localhost').pathname
        const width = widths.find((w) => path.endsWith('/media/' + filename(w)))
        if (!width) return next()
        try {
          const data = await render(width)
          res.setHeader('Content-Type', 'image/webp')
          res.end(data)
        } catch (error) {
          next(error)
        }
      })
    },
    async writeBundle({ dir }) {
      if (!dir) throw new Error('找不到发布目录')
      for (const width of widths) {
        await writeFile(
          join(dir, 'media', filename(width)),
          await render(width),
        )
      }
    },
  }
}
