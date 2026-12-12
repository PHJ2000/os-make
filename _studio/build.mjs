import { build } from 'esbuild'
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
const read = (f) => readFile(f, 'utf8')
const lock = JSON.parse(await read('package-lock.json'))
const licenses = []
for (const [dir, p] of Object.entries(lock.packages)) {
  if (!dir || p.dev) continue
  const license = (await readdir(dir)).find((name) => /^license/i.test(name))
  assert(license, 'No license found in ' + dir)
  licenses.push(
    dir.slice('node_modules/'.length) +
      ' ' +
      p.version +
      '\n\n' +
      (await read(dir + '/' + license)).trim(),
  )
}
const notices = licenses.join('\n\n---\n\n') + '\n'
const result = await build({
  entryPoints: ['_studio/editor.mjs'],
  bundle: true,
  minify: true,
  charset: 'utf8',
  target: 'es2022',
  write: false,
  legalComments: 'inline',
  define: { SOFTWARE_NOTICES: JSON.stringify(notices) },
  format: 'iife',
})
const js = result.outputFiles[0].text
assert(!/<\/script/i.test(js))
const css = await read('_studio/editor.css')
const html = `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; frame-src 'self' about:; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#fffefa">
<meta name="description" content="로컬에서 글을 쓰고 공개할 글만 골라 내보내는 작은 블로그 편집기">
<title>여백 · 블로그 스튜디오</title>
<style>${css}</style></head>
<body><noscript>편집기에는 자바스크립트가 필요합니다. 내보낸 블로그는 자바스크립트 없이도 읽을 수 있습니다.</noscript>
<script>${js}</script></body></html>
`
const check = process.argv.includes('--check')
for (const [name, text] of Object.entries({ 'index.html': html, '_studio/NOTICES.txt': notices })) {
  if (check)
    assert.equal((await read(name)) === text, true, name + ' 업데이트가 필요합니다. npm run build')
  else await writeFile(name, text)
}
console.log(
  (check ? '검증' : '생성') +
    ' · 여백 ' +
    (Buffer.byteLength(html) / 1024).toFixed(0) +
    ' KiB · 라이선스 ' +
    licenses.length +
    '개',
)
