import {
  example,
  newPost,
  newSite,
  restore,
  MAX_POSTS,
  published,
  byteSize,
  validate,
  dateToday,
  LIMIT,
} from './model.mjs'
import { openShelf, read, write, load, remember, stale } from './shelf.mjs'
import { preview, esc, standalone } from './site.mjs'
import { siteZip } from './files.mjs'
import { shrink } from './photo.mjs'
import * as ui from './views.mjs'

const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const byAction = (code) => $('[data-action="' + code + '"]')
document.body.innerHTML = ui.frame()
const dialog = $('#dialog')
let db,
  record,
  site,
  current,
  filter = 'all',
  query = '',
  tab = 'edit',
  styling = false
let changed = 0,
  persisted = 0,
  pending = Promise.resolve(),
  issue = '',
  saveTimer,
  noticeTimer,
  previewTimer
let offset = 0,
  previousPage = '',
  facet = '',
  storedBytes = 0
let approval = null,
  catalog = [],
  largeFocus
const selected = () => site.posts.find((p) => p.id === current)
const dirty = () => changed !== persisted
function notify(text) {
  const snack = $('#snack')
  snack.hidden = false
  snack.textContent = text
  if (dialog.open) dialog.append(snack)
  else document.body.append(snack)
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    snack.hidden = true
  }, 3500)
}
function report(error) {
  const message =
    error.name === 'QuotaExceededError'
      ? '브라우저 저장 공간이 부족합니다. JSON 백업을 받으세요.'
      : error.message || '파일이나 브라우저 설정을 확인해 주세요.'
  if (dialog.open) {
    let alert = $('#problem')
    if (!alert) {
      alert = document.createElement('p')
      alert.id = 'problem'
      alert.className = 'alert'
      alert.role = 'alert'
      dialog.querySelector('.dialog-top').after(alert)
    }
    alert.textContent = message
  } else
    show(
      ui.modal(
        '확인이 필요합니다',
        '<p class="alert">' + esc(message) + '</p>' + ui.cmd('close', '확인', 'primary'),
      ),
    )
}
function show(contents) {
  if (dialog.contains($('#snack'))) document.body.append($('#snack'))
  $('#snack').hidden = true
  dialog.innerHTML = contents
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  dialog.querySelector('button')?.focus()
}
function close() {
  approval = null
  dialog.close()
}
dialog.addEventListener('close', () => {
  approval = null
})
function confirmStep(title, message, button, fn) {
  show(
    ui.modal(
      esc(title),
      `<p>${esc(message)}</p><div class="actions">${ui.cmd('close', '취소')}${ui.cmd('approve', esc(button), 'primary')}</div>`,
    ),
  )
  approval = fn
}
function status() {
  const state = $('#state')
  state.dataset.state = issue ? 'error' : dirty() ? 'saving' : 'ok'
  state.title = issue || '이 브라우저에서 저장 상태 확인'
  $('#sync').textContent = issue
    ? issue === stale
      ? '충돌 해결'
      : '저장 확인'
    : dirty()
      ? '저장 중'
      : '저장됨'
}
function persist(op = 'save') {
  clearTimeout(saveTimer)
  const expected = record
  const action = async () => {
    if (record !== expected || (!dirty() && op === 'save')) return !dirty()
    if (!db) {
      issue = '이 브라우저의 저장소를 사용할 수 없습니다. 창을 닫기 전에 편집용 JSON 백업을 받아 주세요.'
      status()
      return false
    }
    const stamp = changed
    try {
      const result = await write(db, { ...record, site }, op)
      if (record === expected) {
        Object.assign(record, result)
        persisted = stamp
        issue = ''
      }
      return true
    } catch (err) {
      issue =
        err.name === 'QuotaExceededError'
          ? '저장 공간이 부족합니다. JSON 백업을 받아 주세요.'
          : err.message || '저장에 실패했습니다.'
      return false
    } finally {
      status()
    }
  }
  pending = pending.then(action, action)
  return pending
}
function refreshPaper() {
  clearTimeout(previewTimer)
  const mode = $('#mode').value
  const article = selected()?.state === 'trash' ? null : selected()
  const page = mode + (mode === 'article' ? article?.id : '')
  if (page !== previousPage) offset = 0
  if (mode !== 'archive') facet = ''
  previousPage = page
  const next = preview(site, article, mode, offset, facet)
  if ($('#paper').srcdoc !== next) $('#paper').srcdoc = next
}
window.addEventListener('message', (event) => {
  if (event.source !== $('#paper').contentWindow || !event.data || !site) return
  const { type, y, route } = event.data
  if (type === 'paper-scroll' && Number.isFinite(y)) offset = Math.max(0, y)
  if (type !== 'paper-route' || typeof route !== 'string' || route.length > 2500) return
  const [key, query] = route.split('?')
  offset = 0
  if (['home', 'archive', 'about'].includes(key)) {
    facet = query && key === 'archive' ? '?' + query : ''
    $('#mode').value = key
    refreshPaper()
  } else if (/^p-preview-\d+$/.test(key)) {
    const next = published(site)[Number(key.slice('p-preview-'.length))]
    if (!next) return
    if (next.id !== current || styling) {
      current = next.id
      styling = false
      redraw()
    } else {
      $('#mode').value = 'article'
      refreshPaper()
    }
  }
})
function markChanged(immediate = false) {
  if (immediate) storedBytes = byteSize(JSON.stringify(site))
  changed++
  if (issue !== stale) {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => void persist(), immediate ? 0 : 350)
  }
  status()
  clearTimeout(previewTimer)
  previewTimer = setTimeout(refreshPaper, immediate ? 0 : 450)
}
function redrawList() {
  $('#site-name').textContent = site.title.trim() || '이름 없는 블로그'
  $('#filters').innerHTML = ui.filters(site, filter)
  $('#posts').innerHTML = ui.list(site, filter, query, styling ? '' : current)
}
function panel(target) {
  tab = target
  document.body.dataset.panel = tab
  document.body.classList.toggle('designing', styling)
  for (const el of $$('.dock [data-action]'))
    el.setAttribute(
      'aria-pressed',
      el.dataset.action === (styling && tab === 'edit' ? 'theme' : 'panel-' + tab),
    )
}
function resizeTitle() {
  const input = $('textarea[data-key=title]')
  if (!input) return
  input.style.height = 'auto'
  input.style.height = Math.min(205, input.scrollHeight + 3) + 'px'
}
function redraw() {
  previousPage = ''
  offset = 0
  storedBytes = byteSize(JSON.stringify(site))
  redrawList()
  $('#edit').innerHTML = styling ? ui.stylePage(site) : ui.editor(selected())
  $('#mode').value = styling || !selected() || selected().state === 'trash' ? 'home' : 'article'
  panel(tab)
  status()
  refreshPaper()
  resizeTitle()
}
function select(id, mode = false) {
  current = id
  styling = mode
  tab = 'edit'
  redraw()
}
function resetFilter() {
  filter = 'all'
  query = ''
  $('#find').value = ''
}
async function activate(data, fresh = false) {
  await pending
  record = { id: data.id, revision: data.revision || 0 }
  site = data.site
  issue = ''
  changed = fresh ? 1 : 0
  persisted = 0
  resetFilter()
  const active = site.posts.find((p) => p.state !== 'trash')
  select(active?.id)
  close()
  if (fresh) await persist()
  else if (db) await remember(db, data.id)
  if (issue) notify(issue)
}
async function library() {
  await persist()
  catalog = db ? await read(db, 'catalog') : []
  const prior = db && record.id ? await read(db, 'prior', record.id) : null
  show(ui.library(site, catalog, record.id, prior, dirty()))
}
async function replace(data, fresh = true) {
  if (dirty() && !(await persist())) {
    confirmStep(
      '현재 변경을 남겨 둘까요?',
      '현재 변경을 저장하지 못했습니다. 이 상태로 열면 마지막 저장 이후의 변경이 사라집니다. 취소하고 JSON 백업을 먼저 받는 것을 권합니다.',
      '변경 버리고 열기',
      () => activate(data, fresh),
    )
  } else await activate(data, fresh)
}
async function fork(source) {
  if (!db) throw Error('저장소를 사용할 수 없습니다. JSON 백업을 이용해 주세요.')
  const copy = structuredClone(source)
  copy.title = (copy.title || '내 블로그').slice(0, 44).replace(/[\uD800-\uDBFF]$/, '') + ' 사본'
  await pending
  const info = await write(db, { site: copy })
  await activate({ ...info, site: copy })
  notify('새 사본에서 편집합니다.')
}
function insert(p = newPost()) {
  if (site.posts.length >= MAX_POSTS)
    throw Error('블로그별 글은 휴지통을 포함해 ' + MAX_POSTS + '편까지입니다.')
  validate({ ...site, posts: [p, ...site.posts] })
  site.posts.unshift(p)
  resetFilter()
  select(p.id)
  markChanged(true)
  $('#posts').scrollTop = 0
  $('textarea[data-key=title]').focus()
}
function download(value, mime, name) {
  const url = URL.createObjectURL(new Blob([value], { type: mime }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
function wrap(kind) {
  const area = $('textarea[data-key=body]')
  if (!area) return
  const a = area.selectionStart,
    b = area.selectionEnd,
    s = area.value
  const [before, fallback, after] = {
    strong: ['**', '강조', '**'],
    italic: ['*', '기울임', '*'],
    link: ['[', '링크 이름', '](https://example.org)'],
    code: ['`', '코드', '`'],
    heading: ['## ', '소제목', ''],
    quote: ['> ', '인용', ''],
    ul: ['- ', '목록', ''],
  }[kind]
  const val = s.slice(a, b) || fallback
  const left = (!after && a > 0 && s[a - 1] !== '\n' ? '\n' : '') + before
  const body = after ? val : val.split('\n').join('\n' + before)
  const right = after || (s[b] && s[b] !== '\n' ? '\n' : '')
  if (s.length - b + a + left.length + body.length + right.length > area.maxLength)
    throw Error('본문은 50,000자까지 입력할 수 있습니다.')
  area.focus()
  area.setRangeText(left + body + right, a, b, 'end')
  const start = a + left.length
  area.setSelectionRange(start, start + body.length)
  area.dispatchEvent(new Event('input', { bubbles: true }))
}
function expand(active) {
  document.body.classList.toggle('large', active)
  if (active) {
    largeFocus = document.activeElement
    byAction('small').focus()
  } else largeFocus?.focus()
}
async function handle(code) {
  const [action, arg, value] = code.split('-')
  const p = selected()
  switch (action) {
    case 'close':
      close()
      return
    case 'approve': {
      const fn = approval
      approval = null
      if (fn) await fn()
      if (dialog.open && byAction('approve')) close()
      return
    }
    case 'help':
      show(ui.guide())
      $('#notice').textContent = SOFTWARE_NOTICES
      return
    case 'pc':
    case 'mobile':
      $('.stage').classList.toggle('phone', code === 'mobile')
      for (const key of ['pc', 'mobile']) byAction(key).setAttribute('aria-pressed', key === code)
      return
    case 'large':
    case 'small':
      expand(code === 'large')
      return
    case 'panel':
      panel(arg)
      resizeTitle()
      if (arg === 'preview') refreshPaper()
      return
    case 'theme':
      select(current, true)
      return
    case 'return':
      select(current)
      return
    case 'choose':
      site[arg] = value
      for (const opt of $$('[data-action^="choose-' + arg + '-"]'))
        opt.setAttribute('aria-pressed', opt.dataset.action === code)
      $('#mode').value = 'home'
      markChanged(true)
      return
    case 'filter':
      filter = arg
      redrawList()
      $('#posts').scrollTop = 0
      byAction(code).focus()
      return
    case 'select':
      select(arg)
      return
    case 'new':
      insert()
      return
    case 'duplicate': {
      const { id, slug } = newPost()
      insert({ ...p, id, slug, state: 'draft' })
      return
    }
    case 'mark':
      wrap(arg)
      return
    case 'trash':
      p.state = 'trash'
      select(site.posts.find((t) => t.state !== 'trash')?.id)
      markChanged(true)
      notify('휴지통으로 옮겼습니다. 글 목록에서 복구할 수 있어요.')
      return
    case 'recover':
      p.state = 'draft'
      resetFilter()
      select(p.id)
      markChanged(true)
      return
    case 'erase':
      confirmStep(
        '이 글을 영구 삭제할까요?',
        (p.title || '제목 없는 글') +
          '을 현재 블로그에서 삭제합니다. 따로 보관한 복원 지점과 JSON 파일에는 남을 수 있습니다.',
        '영구 삭제',
        () => {
          site.posts = site.posts.filter((t) => t !== p)
          select(site.posts.find((t) => t.state === 'trash')?.id)
          markChanged(true)
        },
      )
      return
    case 'art': {
      const change = () => {
        Object.assign(p, { cover: arg, photo: '', alt: '' })
        $('#covers').innerHTML = ui.photoFields(p)
        byAction(code).focus()
        markChanged(true)
      }
      if (p.photo)
        confirmStep(
          '사진을 제거할까요?',
          '현재 글에서 사진과 설명을 지우고 표지를 바꿉니다.',
          '표지 변경',
          change,
        )
      else change()
      return
    }
    case 'photo':
      $('#photo').click()
      return
    case 'save':
      if (await persist()) notify('이 브라우저에 저장했습니다.')
      else
        show(
          ui.modal(
            '저장 상태',
            ui.box(
              '저장하지 못했습니다',
              esc(issue),
              ui.cmd('backup', 'JSON 백업', 'primary', 'download') +
                (db ? ui.cmd('fork', '사본 저장', '', 'copy') : '') +
                ui.cmd('library', '보관함'),
            ),
          ),
        )
      return
    case 'send':
      show(ui.outputs(site))
      return
    case 'html':
      download(standalone(site), 'text/html;charset=utf-8', 'blog.html')
      return
    case 'zip':
      download(siteZip(site), 'application/zip', 'blog-site.zip')
      return
    case 'backup':
      validate(site)
      download(JSON.stringify(site), 'application/json', 'yeobaek-private-' + dateToday() + '.json')
      return
    case 'import':
      $('#backup').click()
      return
    case 'library':
      await library()
      return
    case 'open':
      await replace(await load(db, arg), false)
      return
    case 'blank':
      await replace({ site: newSite() })
      return
    case 'sample':
      await replace({ site: example() })
      return
    case 'checkpoint':
      if (!db) throw Error('이 브라우저는 저장소를 이용할 수 없습니다.')
      if (await persist('checkpoint')) {
        await library()
        notify('현재 버전을 따로 기록했습니다.')
      } else throw Error(issue)
      return
    case 'rollback':
      await fork((await load(db, record.id, 'prior')).site)
      return
    case 'fork':
      await fork(site)
      return
    case 'remove': {
      const item = catalog.find((r) => r.id === arg)
      if (!item || item.id === record.id) return
      confirmStep(
        '블로그를 영구 삭제할까요?',
        (item.title || '제목 없음') +
          '의 글과 복원 지점을 이 브라우저에서 삭제합니다. 되돌릴 수 없습니다.',
        '영구 삭제',
        async () => {
          await write(db, item, 'delete')
          await library()
        },
      )
      return
    }
  }
}
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]')
  if (target && !target.disabled && site) handle(target.dataset.action).catch(report)
})
document.addEventListener('input', (e) => {
  const el = e.target
  if (!site) return
  if (el.id === 'find') {
    query = el.value
    redrawList()
    return
  }
  if (!el.dataset.key) return
  const key = el.dataset.key
  const obj = styling ? site : selected()
  const last = obj[key]
  obj[key] = el.value
  const delta = byteSize(JSON.stringify(el.value)) - byteSize(JSON.stringify(last))
  if (storedBytes + delta > LIMIT) {
    obj[key] = el.value = last
    notify('저장 한도를 넘었습니다. 사진이나 글을 줄여 주세요.')
    return
  }
  storedBytes += delta
  if (!styling) {
    if (key === 'title') resizeTitle()
    if (key === 'body') $('#chars').textContent = ui.chars(obj)
    $('#mode').value = 'article'
  } else if (key === 'about') $('#mode').value = 'about'
  else if (key !== 'author') $('#mode').value = 'home'
  redrawList()
  markChanged()
})
async function changeFile(input) {
  const file = input.files[0]
  input.value = ''
  if (!file) return
  if (input.id === 'backup') {
    if (file.size > LIMIT) throw Error('백업은 최대 12 MB입니다.')
    const data = restore(await file.text())
    for (const p of data.posts)
      if (p.photo) {
        const img = new Image()
        img.src = p.photo
        await img.decode()
      }
    await replace({ site: data })
    notify('원래 블로그를 유지하고 백업을 새로 열었습니다.')
  } else {
    const p = selected()
    const photo = await shrink(file)
    if (!p || p !== selected() || styling || p.state === 'trash') return
    const next = { ...p, cover: 'photo', alt: '', photo }
    validate({ ...site, posts: site.posts.map((e) => (e === p ? next : e)) })
    Object.assign(p, next)
    $('#covers').innerHTML = ui.photoFields(p)
    $('input[data-key=alt]').focus()
    markChanged(true)
  }
}
document.addEventListener('change', (e) => {
  const el = e.target
  if (el.id === 'mode') refreshPaper()
  else if (el.id === 'include') {
    selected().state = el.checked ? 'published' : 'draft'
    redrawList()
    markChanged(true)
    notify(el.checked ? '다음 공개 파일에 이 글을 포함합니다.' : '초안으로 돌렸습니다.')
  } else if (el.type === 'file') changeFile(el).catch(report)
})
document.addEventListener('keydown', (e) => {
  if (!site || e.isComposing || dialog.open) return
  if (e.key === 'Escape' && document.body.classList.contains('large')) expand(false)
  if (!e.ctrlKey && !e.metaKey) return
  const key = e.key.toLowerCase()
  if (key === 's') {
    e.preventDefault()
    handle('save').catch(report)
  }
  if (e.target.dataset.key === 'body' && (key === 'b' || key === 'i')) {
    e.preventDefault()
    handle(key === 'b' ? 'mark-strong' : 'mark-italic').catch(report)
  }
})
window.addEventListener('resize', resizeTitle)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && dirty()) void persist()
})
window.addEventListener('pagehide', () => {
  if (dirty()) void persist()
})
window.addEventListener('beforeunload', (e) => {
  if (dirty()) {
    void persist()
    e.preventDefault()
    e.returnValue = true
  }
})
async function start() {
  try {
    db = await openShelf()
  } catch {
    db = null
  }
  if (db) {
    const list = await read(db, 'catalog')
    if (list.length) {
      const last = await read(db, 'metadata', 'last')
      const recent = list.find((s) => s.id === last) || list.sort((a, b) => b.time - a.time)[0]
      await activate(await load(db, recent.id))
      return
    }
  }
  await activate({ site: example() }, true)
}
start().catch(async (err) => {
  db = null
  await activate({ site: example() }, true)
  report(err)
})
