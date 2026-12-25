// V3 review copy. Built independently so the toolbar never ships on Pages.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'vite'

const result = await build({
  publicDir: false,
  base: './',
  build: {
    write: false,
    modulePreload: false,
    cssCodeSplit: false,
    rolldownOptions: { input: resolve('form-preview.html') },
  },
})
const output = result.output
const scripts = output.filter((item) => item.type === 'chunk')
const css = output.filter((item) => item.fileName.endsWith('.css'))
if (scripts.length !== 1 || css.length !== 1)
  throw new Error('预览必须只包含一个脚本及一个样式文件。')
const shell = await readFile('form-preview.html', 'utf8')
const html = shell
  .replace('</head>', () =>
    [
      "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'\">",
      '<style>' + css[0].source + '</style></head>',
    ].join('\n'),
  )
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script type="module">' +
      scripts[0].code.replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
const out = resolve(process.env.REPORT_DIR || '../artifacts-web3forms')
await mkdir(out, { recursive: true })
await writeFile(resolve(out, 'ROOT-23-友链表单离线预览.html'), html)
console.log('已导出离线模拟预览。')
