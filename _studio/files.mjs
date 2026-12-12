import { zipSync, strToU8 } from 'fflate'
import { esc, sitePages, routes } from './site.mjs'
import { ready } from './model.mjs'
function distribution(site) {
  const urls = Object.values(routes(site)).map(
    (path) => site.url + '/' + path.replace(/index\.html$/, ''),
  )
  const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n'
  const map =
    declaration +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${esc(u)}</loc></url>`).join('\n')}
</urlset>`
  const feed =
    declaration +
    `<rss version="2.0"><channel><title>${esc(site.title)}</title><link>${esc(urls[0])}</link>
<description>${esc(site.subtitle || site.title)}</description><language>ko-kr</language>
${site.posts
  .map(
    (
      p,
      i,
    ) => `<item><title>${esc(p.title)}</title><link>${esc(urls[i + 3])}</link><guid>${esc(urls[i + 3])}</guid>
<pubDate>${new Date(p.date + 'T00:00:00Z').toUTCString()}</pubDate>
<description>${esc(p.summary || p.title)}</description></item>`,
  )
  .join('\n')}
</channel></rss>`
  return { 'feed.xml': feed, 'sitemap.xml': map }
}
export function staticFiles(source) {
  const site = ready(source)
  const pages = sitePages(site)
  pages['.nojekyll'] = ''
  pages['404.html'] =
    `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>페이지를 찾을 수 없습니다</title><style>body{margin:15vh auto;width:min(85%,680px);font:1.15rem/1.65 system-ui;background:#fcfaf6;color:#2d3331;overflow-wrap:anywhere}a{color:#a34428}</style><body><p>${esc(site.title)}</p><h1>페이지를 찾을 수 없습니다.</h1><p>주소를 다시 확인해 주세요.</p>${site.url ? '<a href="' + esc(site.url) + '/">처음으로 돌아가기</a>' : ''}</body></html>`
  if (site.url) Object.assign(pages, distribution(site))
  const assets = Object.fromEntries(Object.entries(pages).map(([path, html]) => [path, strToU8(html)]))
  for (const p of site.posts) {
    if (p.cover === 'photo')
      assets['media/' + p.slug + '.jpg'] = Uint8Array.from(atob(p.photo.slice(23)), (c) =>
        c.charCodeAt(0),
      )
  }
  return assets
}
export function siteZip(source) {
  const files = staticFiles(source)
  const mtime = new Date(2001, 0, 1, 0, 0, 0)
  return zipSync(files, { level: 6, mtime })
}
