import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import type { Plugin } from 'vite'

// Opaque redactions in source pixels. Reject a replacement until its layout is reviewed.
const certificates = [
  {
    file: 'award-challenge-cup.jpg',
    hash: '4e253255188dcf8da55378c70f1431235bdfce208bc9bad6edd61b3623ac25f3',
    regions: [
      [985, 788, 82, 86],
      [1126, 833, 364, 41],
    ],
  },
  {
    file: 'award-smartcar.jpg',
    hash: 'e73fb0c2a23d49f475885576bee6f8d498e7addedcd53c3c89ade72767b62ad8',
    regions: [[34, 1820, 404, 41]],
  },
]

async function redact(directory: string, spec: (typeof certificates)[number]) {
  const input = await readFile(join(directory, spec.file))
  if (createHash('sha256').update(input).digest('hex') !== spec.hash)
    throw new Error('请重新核对证书编号和二维码位置 ' + spec.file)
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

export function publicMedia(): Plugin {
  return {
    name: 'public-certificate-redaction',
    apply: (_config, { isSsrBuild }) => !isSsrBuild,
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        const cert = certificates.find((c) =>
          url.pathname.endsWith('/media/' + c.file),
        )
        if (!cert) return next()
        try {
          const data = await redact(
            join(server.config.publicDir, 'media'),
            cert,
          )
          res.setHeader('Content-Type', 'image/jpeg')
          res.end(data)
        } catch (error) {
          next(error)
        }
      })
    },
    async writeBundle({ dir }) {
      if (!dir) throw new Error('找不到发布目录')
      const media = join(dir, 'media')
      for (const cert of certificates) {
        await writeFile(join(media, cert.file), await redact(media, cert))
      }
    },
  }
}
