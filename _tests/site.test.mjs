import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { unzipSync, strFromU8 } from 'fflate'
import {
  example,
  newPost,
  newSite,
  restore,
  MAX_POSTS,
  LIMIT,
  issues,
  published,
  splitTags,
  validDate,
  validSlug,
  canonical,
  dimensions,
  ready,
} from '../_studio/model.mjs'
import { renderBody, preview, standalone } from '../_studio/site.mjs'
import { siteZip, staticFiles } from '../_studio/files.mjs'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('backups retain every post and do not mutate during a build', () => {
  const site = example()
  const original = JSON.stringify(site)
  siteZip(site)
  standalone(site)
  assert.deepEqual(restore(original), site)
  assert.equal(restore(original).posts.length, 4)
  assert.equal(newPost().state, 'draft')
  assert.equal(newSite().posts.length, 0)
})
test('drafts, trash, unused identities and their metadata never enter either release', () => {
  const site = example()
  site.posts[1].state = 'trash'
  site.posts[1].category = 'hidden-category'
  site.posts[1].tags = 'hidden-tag'
  const combined =
    standalone(site) +
    Object.values(unzipSync(siteZip(site)))
      .map((a) => strFromU8(a))
      .join('')
  for (const p of [site.posts[1], site.posts[3]]) {
    for (const text of [p.title, p.slug, p.body.slice(0, 15), p.id])
      assert(!combined.includes(text), text)
  }
  assert(!combined.includes('hidden-category') && !combined.includes('hidden-tag'))
  assert(!combined.includes(site.posts[0].id))
  assert(combined.includes(site.posts[0].title))
})
test('invalid or incomplete private posts do not block a public copy', () => {
  const site = example()
  site.posts.push({ ...newPost(), slug: '', date: '' })
  assert.equal(issues(site).length, 0)
  site.posts.at(-1).state = 'published'
  assert.equal(issues(site).length, 4)
  assert.throws(() => standalone(site))
  assert.throws(() => siteZip(site))
  assert(restore(JSON.stringify(site)))
})
test('validation distinguishes a real date from a normalized date', () => {
  for (const d of ['0001-01-01', '2020-02-29', '2026-01-31']) assert(validDate(d))
  for (const d of ['2026-02-29', '2026-02-30', '00', '0000-01-01', '2026-13-01', '2026-01-02x'])
    assert(!validDate(d))
})
test('permalinks are portable, unique and independent of title and order', () => {
  for (const value of ['a', '2026-12-02', 'post-1']) assert(validSlug(value))
  for (const value of [
    'con',
    'aux',
    'prn',
    'nul',
    'lpt8',
    'com4',
    '-abc',
    'u--w',
    '..',
    'hello/hi',
    'Ab',
    '하',
    'x'.repeat(65),
  ])
    assert(!validSlug(value))
  const s = example()
  s.posts[1].title = s.posts[0].title
  assert.equal(ready(s).posts.length, 3)
  s.posts[1].slug = s.posts[0].slug
  assert.throws(() => siteZip(s), /같은 주소/)
})
test('date order is stable and tag order is preserved', () => {
  const s = example()
  s.posts[2].date = s.posts[0].date
  assert.deepEqual(published(s), [s.posts[0], s.posts[2], s.posts[1]])
  assert.deepEqual(splitTags(' 가 ,나, 가，， 다 '), ['가', '나', '다'])
  s.posts[0].tags = Array.from({ length: 13 }, (_, i) => i).join(',')
  assert.throws(() => standalone(s), /12개/)
})
test('unsupported and overlong backups or duplicate identifiers are rejected', () => {
  for (const mutate of [
    (s) => (s.title = 'a'.repeat(49)),
    (s) => (s.name = ''),
    (s) => (s.theme = '__proto__'),
    (s) => (s.posts[0].title = '\ud800'),
    (s) => (s.posts[0].date = '\ufffe'),
    (s) => (s.posts[1].id = s.posts[0].id),
    (s) => (s.posts[0].body = false),
    (s) => (s.posts[0].cover = 'hidden'),
    (s) => (s.posts[0].state = 'mistake'),
    (s) => (s.posts[0].photo = 'xyz'),
    (s) => (s.posts = Array.from({ length: MAX_POSTS + 1 }, () => newPost())),
  ]) {
    const input = example()
    mutate(input)
    assert.throws(() => restore(JSON.stringify(input)))
  }
  for (const raw of ['{', 'null', '[]', ' '.repeat(LIMIT + 1)]) assert.throws(() => restore(raw))
})
test('photo metadata rejects invalid image encodings and malformed headers', () => {
  for (const data of [
    '',
    'data:image/jpeg;base64,xyz',
    'data:image/webp;base64,AAAA',
    'https://example.org/p.jpg',
  ]) {
    const s = example()
    Object.assign(s.posts[0], { photo: data, cover: 'photo' })
    assert.throws(() => restore(JSON.stringify(s)), /사진/)
  }
  assert.throws(() => dimensions(new Uint8Array([1, 2, 3])))
  assert.throws(() => dimensions(new Uint8Array(120)))
  const buffer = Buffer.from('89504e470d0a1a0a0000000d494844520000078000000438000000000000000000', 'hex')
  assert.deepEqual(dimensions(buffer), ['png', 1920, 1080])
})
test('origin accepts HTTPS including a subpath but no credentials, queries or fragments', () => {
  assert.equal(canonical(' https://example.org/notes/ '), 'https://example.org/notes')
  assert.equal(canonical('  '), '')
  for (const u of [
    'https:///bad',
    'http://example.org',
    '/a',
    'https://user@example.org',
    'https://example.org?a',
    'https://example.org#b',
    'file:///demo',
  ])
    assert.equal(canonical(u), null)
})
test('links require HTTP(S), remote image requests and raw HTML are suppressed', () => {
  const html = renderBody(
    '![alt](https://example.org/cover.png)\n<script>example</script>\n[도움](https://example.org/)\n[내부](file:///test.txt)',
  )
  assert(!/<(?:img|script)\b/i.test(html))
  assert(html.includes('noreferrer noopener'))
  assert.equal(html.match(/<a /g)?.length, 1)
  assert(html.includes('&lt;script&gt;'))
})
test('user text cannot become markup, attributes or inline script', () => {
  const site = example()
  const msg = '</title><b id="sample">A&B</b>'
  site.title =
    site.posts[0].title =
    site.posts[0].summary =
    site.posts[0].body =
    site.posts[0].tags =
    site.about =
      msg
  for (const text of [standalone(site), ...Object.values(staticFiles(site)).map((a) => strFromU8(a))]) {
    assert(!text.includes('<b id="sample">'))
    assert(!text.includes('A&B'))
  }
})
test('the editor preview separates the current draft from the simulated home', () => {
  const site = example(),
    draft = site.posts.at(-1)
  draft.slug = '<test>'
  assert(preview(site, draft, 'article').includes(draft.title))
  assert(!preview(site, draft, 'article').includes(draft.slug))
  assert(!preview(site, draft, 'home').includes(draft.title))
  assert(!preview(site, draft, 'archive').includes(draft.title))
})
test('no address means no RSS or sitemap. All page paths are relative', () => {
  const site = example()
  const files = unzipSync(siteZip(site))
  assert.deepEqual(Object.keys(files).sort(), [
    '.nojekyll',
    '404.html',
    'about/index.html',
    'archive/index.html',
    'index.html',
    'post/a-place-in-the-sun/index.html',
    'post/quiet-tea/index.html',
    'post/toward-the-sunset/index.html',
  ])
  for (const [path, data] of Object.entries(files)) {
    const html = strFromU8(data)
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      const url = new URL(href, 'https://example.org/demo/' + path)
      assert(url.href.startsWith('https://example.org/demo/'))
      assert(Object.hasOwn(files, url.pathname.slice('/demo/'.length)), [path, href].join(' → '))
    }
  }
})
test('RSS, sitemap, canonical page and 404 links retain the origin subpath', () => {
  const site = example()
  site.title = 'A & B'
  site.url = 'https://example.org/demo/'
  const archive = unzipSync(siteZip(site))
  const text = (name) => strFromU8(archive[name])
  assert.equal((text('feed.xml').match(/<item>/g) || []).length, 3)
  assert.equal(text('sitemap.xml').match(/<url>/g).length, 6)
  assert(text('feed.xml').includes('A &amp; B'))
  assert(text('feed.xml').includes('https://example.org/demo/post/toward-the-sunset/'))
  assert(text('404.html').includes('https://example.org/demo/'))
  assert(text('archive/index.html').includes('rel="canonical" href="https://example.org/demo/archive/"'))
})
test('reproducible public files ignore internal ids', () => {
  assert.equal(standalone(example()), standalone(example()))
  assert.deepEqual(siteZip(example()), siteZip(example()))
})
test('CLI creates new files only and reports errors without dumping the document', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'yeobaek-'))
  try {
    const cli = (...args) =>
      spawnSync(process.execPath, ['_studio/export.mjs', ...args], { encoding: 'utf8' })
    const out = join(dir, 'site.html')
    const source = join(dir, 'blog.json')
    await writeFile(source, JSON.stringify(example()))
    assert.equal(cli(source, out).status, 0)
    assert.equal(await readFile(out, 'utf8'), standalone(example()))
    assert.equal(cli(source, out).status, 1)
    assert.equal(cli('--example', join(dir, 'site.zip')).status, 0)
    assert.equal(cli(source).status, 2)
    await writeFile(source, 'private content')
    assert(!cli(source, join(dir, 'bad.html')).stderr.includes('private content'))
  } finally {
    await rm(dir, { recursive: true })
  }
})
