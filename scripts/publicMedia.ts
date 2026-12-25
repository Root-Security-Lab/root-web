import { certificateFiles } from '../src/content/certificateFiles.ts'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import type { Plugin } from 'vite'

// Opaque redactions in source pixels. Reject a replacement until its layout is reviewed.
const protections = {
  // Mask the printed certificate number; leave the verification QR code visible.
  'award-challenge-cup.jpg': {
    hash: '55982b39f6ffc94f990ab9e6885d8131458a5c67ab79d03be138fc0c70df9dd2',
    regions: [[1920, 1445, 900, 90]],
  },
  'award-huashubei-2025.jpg': {
    hash: '97d4954a6bde135e7fac97c70e74629710b27d931422a5d0aece54d6e1ad8858',
    regions: [],
  },
  'award-smartcar.jpg': {
    hash: 'e73fb0c2a23d49f475885576bee6f8d498e7addedcd53c3c89ade72767b62ad8',
    regions: [[34, 1820, 404, 41]],
  },
} satisfies Record<
  (typeof certificateFiles)[number],
  { hash: string; regions: number[][] }
>

const certificates = certificateFiles.map((file) => ({
  file,
  ...protections[file],
}))
async function redact(directory: string, spec: (typeof certificates)[number]) {
  const input = await readFile(join(directory, spec.file))
  if (createHash('sha256').update(input).digest('hex') !== spec.hash)
    throw new Error('请重新核对证书编号和二维码位置 ' + spec.file)
  if (!spec.regions.length) return input
  return sharp(input)
    .composite(
      spec.regions.map(([left, top, width, height]) => ({
        left,
        top,
        input: {
          create: {
            width,
            height,
            channels: 3 as const,
            background: '#30363c',
          },
        },
      })),
    )
    .jpeg({ quality: 95 })
    .toBuffer()
}

// Thumbnails must use the same verified bytes as the full-size viewer.
function thumbnail(data: Buffer) {
  return sharp(data)
    .rotate()
    .resize({
      width: 800,
      height: 800,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 80 })
    .toBuffer()
}

export function publicMedia(): Plugin {
  return {
    name: 'public-certificate-redaction',
    apply: (_config, { isSsrBuild }) => !isSsrBuild,
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        const preview = url.pathname.endsWith('.thumb.webp')
        const path = url.pathname.replace(/\.thumb\.webp$/, '')
        const cert = certificates.find((c) => path.endsWith('/media/' + c.file))
        if (!cert) return next()
        try {
          const data = await redact(
            join(server.config.publicDir, 'media'),
            cert,
          )
          res.setHeader('Content-Type', preview ? 'image/webp' : 'image/jpeg')
          res.end(preview ? await thumbnail(data) : data)
        } catch (error) {
          next(error)
        }
      })
    },
    async writeBundle({ dir }) {
      if (!dir) throw new Error('找不到发布目录')
      const media = join(dir, 'media')
      for (const cert of certificates) {
        const data = await redact(media, cert)
        await writeFile(join(media, cert.file), data)
        await writeFile(
          join(media, cert.file + '.thumb.webp'),
          await thumbnail(data),
        )
      }
    },
  }
}
