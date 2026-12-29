import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import seoGroup from '../src/content/locales/zh-CN/seo.json' with { type: 'json' }
import pelicanGroup from '../src/content/locales/zh-CN/pelican.json' with { type: 'json' }
import feedGroup from '../src/content/locales/zh-CN/feeds.json' with { type: 'json' }

const { seo } = seoGroup.ui
const { pelican } = pelicanGroup.ui
const { feeds } = feedGroup.ui
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[char]
  })

function readCopy(values: Record<string, string>, key: string) {
  const value = values[key]
  if (typeof value !== 'string') throw new Error('Missing locale key: ' + key)
  return value
}

export function localizedAssets(): Plugin {
  let isSsr = false
  const shellText = {
    language: seo.language,
    locale: seo.locale,
    siteName: seo.siteName,
    defaultTitle: seo.defaultTitle,
    description: seo.description,
    keywords: seo.keywords.join(','),
    author: seo.school + seo.siteName,
    placeName: seo.placeName,
  }
  const demoText = { ...pelican, language: seo.language }
  const assets = [
    ...Object.entries(feeds).map(([name, lines]) => ({
      fileName: name + '.txt',
      contentType: 'text/plain; charset=utf-8',
      render: () => lines.join('\n') + '\n',
    })),
    {
      fileName: 'toys/pelican-cycling-3d.html',
      contentType: 'text/html; charset=utf-8',
      render: () =>
        readFileSync(
          new URL('./templates/pelican-cycling-3d.html', import.meta.url),
          'utf8',
        ).replace(/\{\{(text|js):(\w+)\}\}/g, (_, context, key) => {
          const value = readCopy(demoText, key)
          return context === 'js'
            ? JSON.stringify(value).replace(/</g, '\\u003c')
            : escapeHtml(value)
        }),
    },
  ]
  return {
    name: 'localized-assets',
    configResolved(config) {
      isSsr = Boolean(config.build.ssr)
    },
    transformIndexHtml(html) {
      return html.replace(/\{\{copy:(\w+)\}\}/g, (_, key) =>
        escapeHtml(readCopy(shellText, key)),
      )
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = request.url?.split('?', 1)[0]
        const asset = assets.find(
          ({ fileName }) => pathname === server.config.base + fileName,
        )
        if (!asset || !['GET', 'HEAD'].includes(request.method ?? '')) {
          return next()
        }
        response.setHeader('Content-Type', asset.contentType)
        response.end(request.method === 'HEAD' ? undefined : asset.render())
      })
    },
    generateBundle() {
      if (isSsr) return
      for (const asset of assets) {
        this.emitFile({
          type: 'asset',
          fileName: asset.fileName,
          source: asset.render(),
        })
      }
    },
  }
}
