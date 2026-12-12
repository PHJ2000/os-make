import MarkdownIt from 'markdown-it'
import { drawing } from './art.mjs'
import { reader } from './reader.mjs'
import { paper } from './paper.mjs'
import { themes, ready, published, splitTags, validDate } from './model.mjs'

const entities = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }
export const esc = (value) => String(value).replace(/[<>&"']/g, (c) => entities[c])
const md = new MarkdownIt({ html: false, linkify: false, breaks: true, maxNesting: 14 })
md.validateLink = (href) => {
  if (!/^https?:\/\/[^\s\\]+$/i.test(href)) return false
  try {
    const parsed = new URL(href)
    return !!parsed.hostname && !parsed.username && !parsed.password
  } catch {
    return false
  }
}
md.renderer.rules.image = (tokens, i) => esc(tokens[i].content)
md.renderer.rules.link_open = (tokens, i, options, env, self) => {
  tokens[i].attrSet('rel', 'noreferrer noopener')
  return self.renderToken(tokens, i, options)
}
for (const kind of ['heading_open', 'heading_close']) {
  md.renderer.rules[kind] = (tokens, i, options, env, self) => {
    const token = tokens[i]
    if (token.tag === 'h1') token.tag = 'h2'
    return self.renderToken(tokens, i, options)
  }
}
md.renderer.rules.table_open = () => '<div class="scroll"><table>'
md.renderer.rules.table_close = () => '</table></div>'
export const renderBody = (source) => md.render(source)
const smallDate = (d) => (validDate(d) ? `<time datetime="${d}">${d.replaceAll('-', '. ')}</time>` : '')
const heading = (p) => esc(p.title.trim() || '제목 없는 글')
const caption = (p) =>
  `<div class="meta"><b>${esc(p.category.trim() || '기록')}</b> ${smallDate(p.date)}</div>`
export function cover(p, base = '') {
  if (p.cover === 'none') return ''
  if (p.cover === 'photo')
    return `<figure><img loading="lazy" src="${base ? base + 'media/' + p.slug + '.jpg' : esc(p.photo)}" alt="${esc(p.alt.trim())}"></figure>`
  return `<figure>${drawing(p.cover)}</figure>`
}
function classify(p) {
  return [
    '연도 · ' + p.date.slice(0, 4),
    '분류 · ' + (p.category.trim() || '기록'),
    ...splitTags(p.tags).map((t) => '태그 · ' + t),
  ]
}
function archive(posts, link) {
  const labels = posts.map(classify)
  const options = [...new Set(labels.flat())].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  return `<div class="intro"><p class="eyebrow">글 ${posts.length}편</p><h1>모든 글</h1></div>
 <div class="controls only-js" role="search">
 <input type="search" class="search" aria-label="모든 글 검색" placeholder="제목, 본문, 태그 검색">
 <select class="choose" aria-label="연도, 분류 또는 태그"><option value="">전체 보기</option>${options.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select>
 <button class="reset" type="button">지우기</button></div>
 <p class="result only-js" role="status"></p>
 <ul class="records">${posts
   .map(
     (
       p,
       i,
     ) => `<li data-record="${esc([p.title, p.summary, p.body, p.tags, p.category, p.date].join(' '))}" data-facets="${esc(JSON.stringify(labels[i]))}">
 <a ${link('p-' + p.slug)}>${smallDate(p.date)}<strong>${heading(p)}</strong><span>${esc(p.category.trim() || '기록')}</span></a></li>`,
   )
   .join('')}</ul>`
}
function front(site, link, base) {
  return `<div class="intro"><p class="eyebrow">최근 글</p><h1>${esc(site.subtitle.trim() || site.title)}</h1></div>
 <div class="cards ${site.layout}">${
   site.posts
     .map(
       (p) => `<a ${link('p-' + p.slug)} class="card ${p.cover !== 'none' ? 'has-art' : ''}">
 ${cover(p, base)}<div>${caption(p)}<h2>${heading(p)}</h2><p>${esc(p.summary)}</p></div></a>`,
     )
     .join('') || '<p>공개할 글을 선택하면 여기에 표시됩니다.</p>'
 }</div>`
}
function about(site) {
  return `<article class="article reading"><p class="eyebrow">소개</p><h1>${esc(site.author.trim() || site.title)}</h1>
 <div class="copy">${renderBody(site.about) || '<p>' + esc(site.subtitle) + '</p>'}</div></article>`
}
function entry(site, p, link, base) {
  const i = site.posts.indexOf(p)
  const next = (key, label) =>
    key ? `<a ${link('p-' + key.slug)}><small>${label}</small>${heading(key)}</a>` : '<span></span>'
  return `<article class="article">
 <div class="reading">${caption(p)}<h1>${heading(p)}</h1>
 ${p.summary ? `<p class="lede">${esc(p.summary)}</p>` : ''}
 <p class="byline">${esc(site.author.trim() || site.title)} · ${p.body.replace(/\s+/g, '').length.toLocaleString('ko-KR')}자</p></div>
 ${cover(p, base)}
 <div class="reading">
 <div class="copy">${renderBody(p.body)}</div>
 <div class="chips">${splitTags(p.tags)
   .map((t) => `<a ${link('archive?f=' + encodeURIComponent('태그 · ' + t))}>#${esc(t)}</a>`)
   .join('')}</div>
 <div class="article-nav">${next(site.posts[i - 1], '← 더 최근 글')}${next(i < 0 ? null : site.posts[i + 1], '이전 글 →')}</div>
 </div></article>`
}
export function routes(site) {
  return {
    home: 'index.html',
    archive: 'archive/index.html',
    about: 'about/index.html',
    ...Object.fromEntries(site.posts.map((p) => ['p-' + p.slug, 'post/' + p.slug + '/index.html'])),
  }
}
function documentFor(site, kind, start = 'home', position = 0, extra, facet = '') {
  const blog = site.title.trim() || '이름 없는 블로그'
  const files = routes(site)
  const base = kind === 'site' ? './' + '../'.repeat(files[start].split('/').length - 1) : ''
  function link(route) {
    const [key, query] = route.split('?')
    const href = base ? base + files[key] + (query ? '#' + query : '') : '#' + route
    return `href="${esc(href)}" data-to="${esc(route)}"`
  }
  const byRoute = new Map(site.posts.map((p) => ['p-' + p.slug, p]))
  if (extra) byRoute.set('p-scratch', extra)
  const titles = { home: blog, archive: '모든 글', about: '소개' }
  const name = (key) =>
    key === 'home'
      ? blog
      : (byRoute.has(key) ? byRoute.get(key).title : titles[key] || '') + ' · ' + blog
  function page(key) {
    const html =
      key === 'home'
        ? front(site, link, base)
        : key === 'archive'
          ? archive(site.posts, link)
          : key === 'about'
            ? about(site)
            : entry(site, byRoute.get(key), link, base)
    return `<section data-route="${key}" data-title="${esc(name(key))}" id="${key}" tabindex="-1">${html}</section>`
  }
  const nav = Object.keys(titles)
    .map(
      (key) =>
        `<a ${link(key)}${base && start === key ? ' aria-current="page"' : ''}>${key === 'home' ? '홈' : titles[key]}</a>`,
    )
    .join('')
  const [, bg, ink, hot, line] = themes[site.theme]
  const serif =
    site.type === 'serif'
      ? '"Nanum Myeongjo","Noto Serif CJK KR","AppleMyungjo",Batang,serif'
      : 'system-ui,"Apple SD Gothic Neo",sans-serif'
  const url = site.url && base ? site.url + '/' + files[start].replace(/index\.html$/, '') : ''
  const script = '(' + reader.toString() + ')()'
  return `<!doctype html>
<html lang="ko" data-kind="${kind}" data-start="${esc(start + facet)}" data-offset="${Math.trunc(position)}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: 'self'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(name(start))}</title>
<meta name="description" content="${esc(byRoute.get(start)?.summary || site.subtitle)}">
<meta name="theme-color" content="${bg}">
${url ? `<link rel="canonical" href="${esc(url)}"><link rel="alternate" type="application/rss+xml" href="${base}feed.xml" title="${esc(blog)}">` : ''}
<style>:root{--bg:${bg};--ink:${ink};--hot:${hot};--line:${line};--heading:${serif}}
${paper}
#preview-tip{position:fixed;bottom:20px;inset-inline:5%;background:var(--ink);color:var(--bg);border-radius:8px;padding:.8rem;text-align:center;font-size:.9rem}
</style></head>
<body>
<a href="#content" class="skip">본문으로 이동</a>
<div class="shell">
<header><a class="brand" ${link('home')}><span class="sigil"></span>${esc(blog)}</a><nav aria-label="사이트 메뉴">${nav}</nav></header>
<main id="content" tabindex="-1">${kind !== 'single' ? page(start) : Object.keys(files).map(page).join('')}</main>
<footer><span>© ${esc(site.author.trim() || blog)}</span>${url ? `<a href="${base}feed.xml">RSS 구독</a>` : ''}<a ${link('archive')}>모든 글 보기 ↗</a></footer>
</div>
${kind === 'preview' ? '<div id="preview-tip" role="status" hidden>미리보기에서는 외부 링크를 열지 않아요.</div>' : ''}
<script>${script}</script></body></html>`
}
export const standalone = (source) => documentFor(ready(source), 'single')
export function preview(source, current, mode, position = 0, facet = '') {
  const posts = published(source)
  const selected = posts.indexOf(current)
  // Never use incomplete, duplicate, or untrusted filenames in preview routes.
  const site = { ...source, url: '', posts: posts.map((p, i) => ({ ...p, slug: 'preview-' + i })) }
  let key = ['about', 'archive'].includes(mode) ? mode : 'home'
  if (mode === 'article' && current) key = selected < 0 ? 'p-scratch' : 'p-preview-' + selected
  return documentFor(
    site,
    'preview',
    key,
    position,
    key === 'p-scratch' ? current : null,
    key === 'archive' ? facet : '',
  )
}
export function sitePages(data) {
  const site = ready(data)
  const files = routes(site)
  return Object.fromEntries(
    Object.entries(files).map(([key, path]) => [path, documentFor(site, 'site', key)]),
  )
}
