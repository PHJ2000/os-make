import assert from 'node:assert/strict'
import { readFile, mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { unzipSync } from 'fflate'
import { chromium, firefox, webkit } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { restore } from '../_studio/model.mjs'
const name = process.env.ENGINE || 'chromium'
const browser = await { chromium, firefox, webkit }[name].launch({
  channel: name === 'chromium' ? process.env.PLAYWRIGHT_CHANNEL : undefined,
})
const dir = await mkdtemp(join(tmpdir(), 'yeobaek-web-'))
const editor = await readFile('index.html')
const server = createServer((req, res) => {
  if (req.url === '/demo/index.html') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(editor)
  } else {
    res.statusCode = 404
    res.end()
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = 'http://127.0.0.1:' + server.address().port + '/demo/index.html'
const local = pathToFileURL('index.html').href
const errors = []
function observe(p) {
  p.setDefaultTimeout(6000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(new URL(url).origin + '/'))
      errors.push('external ' + r.url())
  })
  return p
}
const control = (p, k) => p.locator('[data-action="' + k + '"]:visible').first()
const field = (p, k) => p.locator('[data-key="' + k + '"]')
const act = async (p, key) => control(p, key).click()
const saved = async (p) => p.waitForSelector('#state[data-state=ok]')
async function download(p, key) {
  const [file] = await Promise.all([p.waitForEvent('download'), act(p, key)])
  return readFile(await file.path())
}
async function fileInput(p, key, file) {
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'), act(p, key)])
  await chooser.setFiles(file)
}
async function fits(p) {
  const bad = await p.evaluate(() =>
    [
      document.documentElement,
      ...document.querySelectorAll('.pane,.edit-scroll,.toolbar,.stage,#dialog,.shell'),
    ]
      .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
      .map((e) => [e.className, e.id, e.scrollWidth, e.clientWidth]),
  )
  assert.deepEqual(bad, [])
}
async function axe(p) {
  if (process.env.AXE !== 'yes' || name !== 'chromium') return
  const results = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  assert.deepEqual(
    results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  )
}
async function responsive(w) {
  const context = await browser.newContext({
    viewport: { width: w, height: w === 740 ? 412 : 836 },
    locale: 'ko-KR',
  })
  const p = observe(await context.newPage())
  try {
    await p.goto(local)
    await saved(p)
    await fits(p)
    const paper = p.frameLocator('#paper')
    if (w <= 850) await act(p, 'panel-preview')
    await paper.locator('.article h1').waitFor()
    await fits(p)
    await waitForPaint(paper.locator('html.enhanced nav a').first())
    await paper.locator('nav a').first().click()
    await paper.locator('.card').nth(2).waitFor()
    await waitForPaint(paper.locator('html.enhanced .card').nth(1))
    await paper.locator('.card').nth(1).click()
    await paper.locator('.article h1').filter({ hasText: '햇빛' }).waitFor()
    if (w <= 850) await act(p, 'panel-edit')
    assert.equal(await field(p, 'title').inputValue(), '햇빛이 드는 자리')
    await act(p, 'theme')
    await act(p, 'choose-theme-moon')
    await act(p, 'choose-layout-list')
    await field(p, 'title').fill('기록이 모이는 창')
    await saved(p)
    await fits(p)
    await act(p, 'send')
    await fits(p)
    await act(p, 'close')
    if (w <= 1120) await act(p, 'panel-rail')
    await act(p, 'new')
    await field(p, 'title').fill('이름이 긴 글을 시험합니다 '.repeat(6))
    await field(p, 'body').fill('천천히')
    await act(p, 'mark-strong')
    assert((await field(p, 'body').inputValue()).includes('**'))
    await saved(p)
    await fits(p)
    await p.reload()
    await saved(p)
    assert.equal(await p.locator('#site-name').textContent(), '기록이 모이는 창')
    assert.match(await field(p, 'title').inputValue(), /^이름이 긴 글/)
    console.log(name, w, 'file, paper, design, draft saved')
  } finally {
    await context.close()
  }
}
async function story() {
  const ctx = await browser.newContext({ viewport: { width: 1376, height: 920 }, acceptDownloads: true })
  const p = observe(await ctx.newPage())
  await p.goto(url)
  await saved(p)
  await axe(p)
  await act(p, 'library')
  await act(p, 'checkpoint')
  await control(p, 'rollback').waitFor()
  await act(p, 'close')
  await act(p, 'new')
  await p.locator('#include').check()
  await act(p, 'send')
  assert(await control(p, 'zip').isDisabled())
  await act(p, 'close')
  await field(p, 'title').fill('감귤 산책')
  await field(p, 'body').fill(
    '오늘의 기록과 첫 글.\n\n![사진](https://example.org/external.jpg)\n\n### 두 번째 단락\n\n[자료](https://example.org/)',
  )
  await field(p, 'category').fill('여행')
  await field(p, 'date').fill('2026-12-01')
  await field(p, 'tags').fill('기록, 귤')
  await field(p, 'slug').fill('first')
  const png = await p.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 2000
    c.height = 500
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#3a655b'
    ctx.fillRect(0, 0, c.width, c.height)
    return c.toDataURL('image/png')
  })
  const upload = Buffer.from(png.split(',')[1], 'base64')
  await fileInput(p, 'photo', { name: 'local.png', mimeType: 'image/png', buffer: upload })
  await field(p, 'alt').fill('초록색 배경')
  await saved(p)
  await act(p, 'duplicate')
  await field(p, 'title').fill('삭제될 사본')
  await act(p, 'trash')
  await act(p, 'filter-trash')
  await p.locator('#posts .entry').first().click()
  await act(p, 'recover')
  assert.equal(await p.locator('#include').isChecked(), false)
  await act(p, 'trash')
  await act(p, 'theme')
  await field(p, 'url').fill('https://example.org/demo')
  await act(p, 'choose-theme-grove')
  await saved(p)
  await axe(p)
  await act(p, 'send')
  await axe(p)
  const backup = await download(p, 'backup')
  const site = restore(backup.toString())
  assert.equal(site.posts.length, 6)
  const html = await download(p, 'html')
  const files = unzipSync(await download(p, 'zip'))
  for (const value of [html, ...Object.values(files)]) {
    const str = Buffer.from(value).toString()
    assert(!str.includes('삭제될 사본'))
    assert(!str.includes('막차와 불 밝힌 창들'))
  }
  assert(files['media/first.jpg'])
  assert.equal(Object.keys(files).filter((k) => k.startsWith('media/')).length, 1)
  for (const [key, value] of Object.entries(files)) {
    const path = join(dir, key)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, value)
  }
  await writeFile(join(dir, 'all.html'), html)
  await act(p, 'close')
  await act(p, 'library')
  await act(p, 'rollback')
  await p.locator('#site-name').filter({ hasText: '사본' }).waitFor()
  assert.match(await field(p, 'title').inputValue(), /^해가 지는/)
  await act(p, 'library')
  await act(p, 'blank')
  await p.locator('.blank').waitFor()
  await act(p, 'library')
  await fileInput(p, 'import', {
    name: 'wrong.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await p.waitForSelector('#problem')
  await fileInput(p, 'import', { name: 'backup.json', mimeType: 'application/json', buffer: backup })
  await p.waitForSelector('#dialog', { state: 'hidden' })
  await saved(p)
  assert.equal(await field(p, 'title').inputValue(), '감귤 산책')
  await act(p, 'library')
  await p.locator('#dialog[open] .libitem').first().waitFor()
  assert.equal(await p.locator('.libitem').count(), 4)
  await p.locator('[data-action^="remove-"]').first().click()
  await act(p, 'approve')
  await p.waitForFunction(() => document.querySelectorAll('.libitem').length === 3)
  await act(p, 'close')
  await ctx.close()
  console.log(name, 'editing, photo, checkpoint, recovery, backup, import, privacy')
}
async function reading() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 884 } })
  const p = observe(await ctx.newPage())
  for (const filename of ['index.html', 'all.html']) {
    await p.goto(pathToFileURL(join(dir, filename)).href)
    await p.locator('.card').first().click()
    const article = p.locator('.article:visible').first()
    await article.locator('h1').filter({ hasText: '감귤' }).waitFor()
    assert.equal(
      await article.locator('figure img').evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      }),
      1600,
    )
    assert.equal(await article.locator('.copy img').count(), 0)
    await fits(p)
    await axe(p)
    await article.locator('.chips a').last().click()
    await p.waitForFunction(() => document.querySelector('.choose')?.value === '태그 · 귤')
    assert.equal(await p.locator('.records li:visible').count(), 2)
    await p.locator('.search').fill('첫 글')
    assert.equal(await p.locator('.records li:visible').count(), 1)
    await p.locator('.reset').click()
    assert.equal(await p.locator('.records li:visible').count(), 4)
    await fits(p)
    await axe(p)
    await p.locator('nav a').nth(2).click()
    await p.locator('section[data-route=about]:visible').waitFor()
  }
  await ctx.close()
  const nojs = await browser.newContext({ javaScriptEnabled: false })
  const q = observe(await nojs.newPage())
  await q.goto(pathToFileURL(join(dir, 'all.html')).href)
  assert.equal(await q.locator('article .copy:visible').count(), 5)
  await nojs.close()
  console.log(name, 'portable and extracted articles, filters, no scripts')
}
async function collision() {
  const ctx = await browser.newContext()
  const p = observe(await ctx.newPage()),
    q = observe(await ctx.newPage())
  await p.goto(url)
  await saved(p)
  await q.goto(url)
  await saved(q)
  await field(p, 'title').fill('먼저 저장한 버전')
  await saved(p)
  await field(q, 'title').fill('뒤에 작업한 버전')
  await q.waitForSelector('#state[data-state=error]')
  await act(q, 'save')
  await act(q, 'fork')
  await q.locator('#site-name').filter({ hasText: '사본' }).waitFor()
  await saved(q)
  assert.equal(await field(q, 'title').inputValue(), '뒤에 작업한 버전')
  await act(q, 'library')
  await q.locator('[data-action^="open-"]').first().click()
  await q.locator('#dialog').waitFor({ state: 'hidden' })
  assert.equal(await field(q, 'title').inputValue(), '먼저 저장한 버전')
  await ctx.close()
  const denied = await browser.newContext()
  await denied.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw new Error('blocked')
      },
    })
  })
  const r = observe(await denied.newPage())
  await r.goto(url)
  await r.waitForSelector('#state[data-state=error]')
  await field(r, 'title').fill('임시 버전')
  await act(r, 'save')
  const raw = await download(r, 'backup')
  assert.equal(restore(raw.toString()).posts[0].title, '임시 버전')
  await denied.close()
  console.log(name, 'two-tab conflict, save copy and denied storage')
}
try {
  await story()
  await reading()
  await collision()
  const widths = process.env.WIDTHS || '320,360,390,740,820,860,1024,1376,1920'
  for (const w of widths.split(',').map(Number)) await responsive(w)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
  await rm(dir, { recursive: true })
}

async function waitForPaint(anchor) {
  // An isolated srcdoc may have a DOM before Chrome has attached its input surface.
  await anchor.evaluate(async (element) => {
    await element.ownerDocument.fonts.ready
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
  })
}
