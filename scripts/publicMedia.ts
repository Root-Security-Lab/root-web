import { certificateFiles } from '../src/content/certificateFiles.ts'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import type { Plugin } from 'vite'

// Opaque redactions in source pixels. Reject a replacement until its layout is reviewed.
const protections = {
  'award-51mcm-2023.jpg': {
    hash: '544b15a8004ba814b99f0812d7458f0be08f5d273e687822f6a6c62004c602a2',
    regions: [[240, 300, 500, 70]],
  },
  'award-51mcm-2024.jpg': {
    hash: '7e82252ad14bbe01430bb353315d59ffe8b86ba5a7e502be0eeff461224d04c6',
    regions: [[305, 400, 600, 70]],
  },
  'award-apmcm-2023.jpg': {
    hash: '0e1a02453427a24c66f0c15cbad5f90e8298412108eae3978827e69770925b06',
    regions: [[240, 955, 420, 45]],
  },
  // Mask the printed certificate number; leave the verification QR code visible.
  'award-challenge-cup.jpg': {
    hash: '55982b39f6ffc94f990ab9e6885d8131458a5c67ab79d03be138fc0c70df9dd2',
    regions: [[1920, 1445, 900, 90]],
  },
  'award-ciscn-2026.jpg': {
    hash: '808c8e61438c9800fc50beb437b3b7182ce7762e81aa697a6456c5e09aa21114',
    regions: [[965, 325, 300, 55]],
  },
  'award-cumcm-2024.jpg': {
    hash: '3e61e52e280bea169666f445593694103a416fc6e253db00d1aae041ab9bdd26',
    regions: [[825, 575, 300, 55]],
  },
  'award-gba-2024.jpg': {
    hash: '992cc23347bdc6893135b4bfd5fd3f38f16f0ae5554deb420153f0bef3fcc2b4',
    regions: [[120, 720, 310, 50]],
  },
  'award-guochuang-2024.jpg': {
    hash: '189d898a410779bafb951fdb745628cc3d64e6986702046488bd7ccdc0d54598',
    regions: [[1120, 895, 270, 50]],
  },
  'award-huashubei-2023.jpg': {
    hash: 'c9dbf03067e0bb1d6222ef220ea161e09aca5be914f06d03bf4e89b56346c033',
    regions: [[165, 870, 420, 42]],
  },
  'award-huashubei-2024.jpg': {
    hash: '2ff01e877e6e1c6bc96dff5aa12b097d73d2ee9446189770b55f2030e872b893',
    regions: [[165, 870, 420, 42]],
  },
  'award-huashubei-2025.jpg': {
    hash: '97d4954a6bde135e7fac97c70e74629710b27d931422a5d0aece54d6e1ad8858',
    regions: [],
  },
  'award-smartcar.jpg': {
    hash: 'e73fb0c2a23d49f475885576bee6f8d498e7addedcd53c3c89ade72767b62ad8',
    regions: [[34, 1820, 404, 41]],
  },
  'research-dachuang-2023-provincial.jpg': {
    hash: '0f4722a6ccf5e190f3d3eaeda4dbb3e676d0e3cb8de12e6f12d5a88f850109c2',
    regions: [[64, 575, 370, 48]],
  },
  'research-dachuang-2024-national.jpg': {
    hash: '436ec0fe7c33676ad342112e9ee9ad99199f9d04a46b58ffef0753e5f178d02b',
    regions: [[150, 865, 500, 60]],
  },
  'research-dachuang-2025-provincial.jpg': {
    hash: '2eb3ce1a06e5499bbff85ea62ebcc5bffc456657b888c9f48458a44c1dd0e2c1',
    regions: [[125, 835, 520, 60]],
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
