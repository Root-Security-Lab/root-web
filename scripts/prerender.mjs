import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const serverDir = 'dist-ssr'
await build({
  build: {
    ssr: 'src/prerender.tsx',
    outDir: serverDir,
    emptyOutDir: true,
    copyPublicDir: false,
  },
})

const entry = (await readdir(serverDir)).find((file) =>
  /^prerender\.(?:m?js)$/.test(file),
)
if (!entry) throw new Error('缺少预渲染入口')
const { renderRoute, paths, base, SITE_URL } = await import(
  pathToFileURL(resolve(serverDir, entry)).href
)

const template = await readFile('dist/index.html', 'utf8')
const shell = /<!-- route-meta:start -->[\s\S]*?<!-- route-meta:end -->/
const root = '<div id="root"></div>'
if (!shell.test(template) || !template.includes(root))
  throw new Error('预渲染模板缺少插槽')

const escape = (text) =>
  String(text).replace(
    /[<>&"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c],
  )
const html = (head, body, hydrate = false) => {
  let output = template
    .replace(shell, () => head)
    .replace(root, () =>
      hydrate ? '<div id="root" data-prerendered>' + body + '</div>' : body,
    )
  if (!hydrate)
    output = output.replace(/<script type="module"[^>]+><\/script>/g, '')
  return output
}

const urls = []
// The optional application page needs a static deep link, but no sitemap entry.
for (const path of [...paths.indexed, ...paths.unlisted]) {
  const markup = renderRoute(path)
  // React 19 hoists route metadata to the beginning of the rendered stream.
  const head = markup.match(
    /^(?:(?:<title>[^<]*<\/title>)|<(?:meta|link)\b[^>]*>)+/,
  )?.[0]
  if (
    !head ||
    !head.includes('rel="canonical"') ||
    !head.includes('name="description"')
  ) {
    throw new Error('预渲染缺少页面元数据 ' + path)
  }
  const body = markup.slice(head.length)
  if (!body.includes('<h1')) throw new Error('预渲染缺少正文 ' + path)
  const directory = 'dist' + (path === '/' ? '' : path)
  await mkdir(directory, { recursive: true })
  await writeFile(directory + '/index.html', html(head, body, true))
  if (paths.indexed.includes(path))
    urls.push(SITE_URL + (path === '/' ? '/' : path + '/'))
}

await writeFile(
  'dist/404.html',
  html(
    '<title>页面未找到</title><meta name="robots" content="noindex">',
    renderRoute('/', true),
  ),
)
await mkdir('dist/join', { recursive: true })
const links = escape(base + 'links/')
await writeFile(
  'dist/join/index.html',
  html(
    '<title>友情链接</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=' +
      links +
      '">',
    '<main><a href="' + links + '">进入友情链接</a></main>',
  ),
)
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map((url) => '  <url><loc>' + escape(url) + '</loc></url>')
      .join('\n') +
    '\n</urlset>\n',
)
const robots = await readFile('dist/robots.txt', 'utf8')
await writeFile(
  'dist/robots.txt',
  robots.replace(/^Sitemap: .*$/m, 'Sitemap: ' + SITE_URL + '/sitemap.xml'),
)

for (const filename of ['llms.txt', 'llm.txt']) {
  const location = 'dist/' + filename
  const text = await readFile(location, 'utf8')
  await writeFile(
    location,
    text.replace(
      /\]\((\/[^)]*)\)/g,
      (_, path) =>
        '](' +
        SITE_URL +
        path +
        (paths.indexed.includes(path) && path !== '/' ? '/' : '') +
        ')',
    ),
  )
}
console.log(
  '已预渲染 ' +
    paths.indexed.length +
    ' 个公开页面，' +
    paths.unlisted.length +
    ' 个非索引页面',
)
