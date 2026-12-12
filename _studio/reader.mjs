// This function is embedded verbatim, with no editor or user-supplied source.
export function reader() {
  const root = document.documentElement
  const main = document.querySelector('main')
  const pages = [...main.querySelectorAll('[data-route]')]
  const local = root.dataset.kind !== 'site'
  const studio = root.dataset.kind === 'preview'
  const items = [...document.querySelectorAll('[data-record]')]
  const search = document.querySelector('.search')
  const choose = document.querySelector('.choose')
  const notice = document.querySelector('.result')
  function filter() {
    const words = search.value.toLocaleLowerCase().normalize('NFC').split(/\s+/).filter(Boolean)
    let count = 0
    for (const item of items) {
      const labels = JSON.parse(item.dataset.facets)
      const text = item.dataset.record.toLocaleLowerCase().normalize('NFC')
      item.hidden = !(
        (!choose.value || labels.includes(choose.value)) &&
        words.every((word) => text.includes(word))
      )
      if (!item.hidden) count++
    }
    notice.textContent = count
      ? '글 ' + count + '편'
      : '맞는 글이 없어요. 검색어 또는 분류를 바꿔 보세요.'
  }
  if (search) {
    search.addEventListener('input', filter)
    choose.addEventListener('change', filter)
    document.querySelector('.reset').addEventListener('click', () => {
      search.value = choose.value = ''
      filter()
      search.focus()
    })
    filter()
  }
  function show(route, focus = true) {
    const [path, query] = route.split('?')
    const page = pages.find((p) => p.dataset.route === path) || pages[0]
    for (const p of pages) p.hidden = p !== page
    const here = page.dataset.route
    for (const link of document.querySelectorAll('nav a[data-to]')) {
      if (link.dataset.to === here) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    }
    if (here === 'archive' && search) {
      const key = new URLSearchParams(query).get('f')
      if (key) {
        choose.value = key
        search.value = ''
      }
      filter()
    }
    document.title = page.dataset.title
    if (focus) {
      page.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }
  if (local) {
    const start = () => (studio ? root.dataset.start : location.hash.slice(1))
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a')
      if (!link) return
      if (studio) {
        event.preventDefault()
        if (link.dataset.to) parent.postMessage({ type: 'paper-route', route: link.dataset.to }, '*')
        else if (link.classList.contains('skip')) main.focus()
        else {
          const tip = document.getElementById('preview-tip')
          tip.hidden = false
          setTimeout(() => {
            tip.hidden = true
          }, 2400)
        }
      } else if (link.classList.contains('skip')) {
        event.preventDefault()
        main.focus()
      } else if (link.dataset.to && link.hash === location.hash) show(location.hash.slice(1))
    })
    if (!studio) window.addEventListener('hashchange', () => show(location.hash.slice(1)))
    show(start(), false)
    if (studio) {
      const offset = Number(root.dataset.offset)
      if (offset > 0) requestAnimationFrame(() => scrollTo(0, offset))
      window.addEventListener(
        'scroll',
        () => parent.postMessage({ type: 'paper-scroll', y: scrollY, route: start() }, '*'),
        { passive: true },
      )
    }
  } else if (search) {
    const apply = () => show('archive?' + location.hash.slice(1), false)
    window.addEventListener('hashchange', apply)
    apply()
  }
  root.classList.add('enhanced')
}
