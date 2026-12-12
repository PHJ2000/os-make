export const LIMIT = 12 * 1024 * 1024
export const MAX_POSTS = 80
export const themes = {
  dusk: ['모래와 노을', '#fcfaf6', '#2d3331', '#a34428', '#eae2d5'],
  grove: ['녹음', '#f4f7ef', '#203e35', '#206349', '#dce7da'],
  ink: ['청사진', '#f7f9ff', '#1b2a41', '#264e99', '#dee6f7'],
  moon: ['야간 열차', '#20262d', '#f5f1e8', '#ffc39e', '#333d48'],
}
export const drawings = {
  coast: '바닷마을',
  grove: '귤나무',
  night: '밤의 창',
  desk: '차 한 잔',
  none: '표지 없음',
}
export const titleLimit = 90
export const dateToday = () => {
  const date = new Date()
  return new Date(date.valueOf() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
export function newPost(date = dateToday()) {
  const id = uid()
  return {
    id,
    state: 'draft',
    title: '',
    date,
    slug: 'note-' + id.slice(0, 8),
    summary: '',
    category: '',
    tags: '',
    body: '',
    cover: 'none',
    photo: '',
    alt: '',
  }
}
export function newSite(title = '나의 첫 블로그') {
  return {
    format: 'yeobaek/1',
    title,
    subtitle: '',
    about: '',
    author: '',
    url: '',
    theme: 'dusk',
    type: 'serif',
    layout: 'feature',
    posts: [],
  }
}
export function example() {
  const p = (title, date, slug, summary, category, tags, cover, body, state = 'published') => ({
    ...newPost(date),
    title,
    slug,
    summary,
    category,
    tags,
    cover,
    body,
    state,
  })
  return {
    ...newSite('창가의 기록'),
    author: '서우',
    subtitle: '바다 가까운 동네에서 주운 작은 장면들',
    about:
      '글을 쓰고 가끔 그림을 그립니다. 바다 가까운 동네에 산 지 세 해가 되었습니다.\n\n토요일마다 걷고, 평일에는 창가에서 차를 마십니다. 이곳에는 산책과 식탁 이야기를 모아 둡니다.',
    posts: [
      p(
        '해가 지는 쪽으로 걸었다',
        '2026-10-17',
        'toward-the-sunset',
        '골목 끝에서 바다까지, 오래된 등대를 보러 가는 스무 분.',
        '산책',
        '바다, 저녁',
        'coast',
        `다섯 시가 조금 지나서 집을 나섰다. 하루 종일 열어 둔 창문으로 짠 냄새가 들어왔다. 창문을 닫는 대신 운동화를 신었다.

## 등대까지 스무 분

세탁소를 지나 첫 번째 모퉁이에서 왼쪽으로 돌면 빨간 지붕 사이로 바다가 보인다. 오늘은 바다보다 하늘이 먼저 눈에 들어왔다.

> 물결이 한 번 접힐 때마다 해가 한 조각씩 늘어났다.

방파제 끝에 앉아 있는 동안 배 두 척이 들어왔다. 돌아오는 길에는 집집마다 부엌에 불이 켜졌다. 그제야 저녁 생각이 났다.

### 다음에 다시 걸을 때

- 작은 보온병에 따뜻한 차를 담아 가기
- 시장 골목으로 돌아서 귤 사기`,
      ),
      p(
        '햇빛이 드는 자리',
        '2026-10-03',
        'a-place-in-the-sun',
        '화분을 조금 돌려 놓고 일주일을 기다렸다.',
        '식물 일지',
        '귤, 창가',
        'grove',
        `한쪽으로 기울어진 작은 귤나무를 보다가 화분을 반 바퀴 돌려 놓았다. 일주일 만에 새잎 두 장이 유리창을 향했다.

## 일곱 번째 잎

새잎은 다른 잎보다 한 톤 밝다. 손끝으로 살짝 스치면 겨울 과일 냄새가 난다.

| 날짜 | 관찰 |
| --- | --- |
| 9월 26일 | 화분 돌리기 |
| 10월 3일 | 새잎 두 장 |`,
      ),
      p(
        '느긋한 찻물의 온도',
        '2026-09-24',
        'quiet-tea',
        '컵 하나를 데우는 동안 잠시 멈출 수 있는 아침.',
        '식탁',
        '아침, 창가',
        'desk',
        `아침 여덟 시, 물이 끓기 전까지 어제 씻어 둔 컵을 골랐다. 유약이 얇아진 손잡이가 손에 꼭 맞았다.

## 오늘의 순서

1. 빈 잔에 뜨거운 물을 붓는다.
2. 찻잎을 덜고 짧게 숨을 돌린다.
3. 그늘이 식탁 모서리까지 오는 것을 지켜본다.

다음 아침에는 조금 더 천천히 움직여 봐야겠다.`,
      ),
      p(
        '막차와 불 밝힌 창들',
        '2026-10-21',
        'last-train',
        '',
        '산책',
        '밤',
        'night',
        '아직 덜 쓴 이야기입니다. 골목의 마지막 창에 불이 꺼질 무렵…',
        'draft',
      ),
    ],
  }
}
export function validDate(value) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value) || value.slice(0, 4) === '0000') return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
}
export function canonical(url) {
  if (!url.trim()) return ''
  if (!/^https:\/\/[^\s@\\?#/][^\s@\\?#]*$/i.test(url.trim())) return null
  try {
    const base = new URL(url.trim())
    if (!base.hostname || base.username || base.password || base.search || base.hash) return null
    return base.href.replace(/\/+$/, '')
  } catch {
    return null
  }
}
export function validSlug(slug) {
  return (
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) &&
    slug.length <= 64 &&
    !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(slug)
  )
}
export const splitTags = (tags) => [
  ...new Set(
    tags
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean),
  ),
]
export const ordered = (posts) =>
  [...posts].sort((a, b) => (a.date === b.date ? 0 : a.date > b.date ? -1 : 1))
export const published = (site) => ordered(site.posts.filter((p) => p.state === 'published'))
export const byteSize = (text) => new TextEncoder().encode(text).byteLength
const invalid = (label) => {
  throw Error(label + ' 형식이나 길이를 확인해 주세요.')
}
function fields(obj, schema) {
  if (
    !obj ||
    Array.isArray(obj) ||
    typeof obj !== 'object' ||
    Object.keys(obj).some((k) => !Object.hasOwn(schema, k))
  )
    invalid('문서 항목')
  for (const [key, length] of Object.entries(schema)) {
    if (!length) continue
    const val = obj[key]
    if (
      typeof val !== 'string' ||
      val.length > length ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.test(val) ||
      !val.isWellFormed()
    )
      invalid(key)
  }
}
// JPEG headers are checked before passing any file to the browser's image decoder.
export function dimensions(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length < 16) invalid('사진')
  if (view.getUint16(0) === 0xffd8) {
    for (let i = 2; i + 9 < bytes.length;) {
      if (bytes[i] !== 255) break
      while (bytes[i] === 255) i++
      if (i + 8 >= bytes.length) break
      const code = bytes[i++]
      if (code === 0xda || code === 0xd9) break
      const len = view.getUint16(i)
      if (len < 2 || len + i > bytes.length) break
      if ([192, 193, 194].includes(code) && len >= 8)
        return ['jpeg', view.getUint16(i + 5), view.getUint16(i + 3)]
      i += len
    }
  }
  if (
    bytes.length >= 33 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(4) === 0x0d0a1a0a &&
    view.getUint32(12) === 0x49484452
  )
    return ['png', view.getUint32(16), view.getUint32(20)]
  if (bytes.length >= 30 && view.getUint32(0) === 0x52494646 && view.getUint32(8) === 0x57454250) {
    const kind = view.getUint32(12)
    if (kind === 0x56503858 && !(bytes[20] & 2))
      return [
        'webp',
        1 + (view.getUint32(24, true) & 0xffffff),
        1 + (view.getUint32(26, true) & 0xffffff),
      ]
    if (kind === 0x5650384c && bytes[20] === 47)
      return [
        'webp',
        1 + (view.getUint32(21, true) & 0x3fff),
        1 + ((view.getUint32(21, true) >> 14) & 0x3fff),
      ]
    if (kind === 0x56503820)
      return ['webp', view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff]
  }
  invalid('사진')
}
export function checkPhoto(photo) {
  if (!photo.startsWith('data:image/jpeg;base64,') || /[^a-zA-Z0-9+/=]/.test(photo.slice(23)))
    invalid('사진')
  let data
  try {
    data = atob(photo.slice(23))
  } catch {
    invalid('사진')
  }
  if (data.length > 640 * 1024 || !data.endsWith('\xff\xd9') || btoa(data) !== photo.slice(23))
    invalid('사진')
  const [type, w, h] = dimensions(Uint8Array.from(data, (c) => c.charCodeAt(0)))
  if (type !== 'jpeg' || !w || !h || Math.max(w, h) > 1600) invalid('사진')
}
export function validate(site) {
  if (byteSize(JSON.stringify(site)) > LIMIT)
    throw Error('블로그 하나의 백업 크기는 최대 12 MB입니다. 사진이나 글을 줄여 주세요.')
  fields(site, {
    format: 32,
    title: 48,
    subtitle: 140,
    about: 8000,
    author: 48,
    url: 250,
    theme: 16,
    type: 16,
    layout: 16,
    posts: 0,
  })
  if (site.format !== 'yeobaek/1' || !Array.isArray(site.posts) || site.posts.length > MAX_POSTS)
    invalid('여백 백업')
  if (
    !Object.hasOwn(themes, site.theme) ||
    !['serif', 'sans'].includes(site.type) ||
    !['feature', 'grid', 'list'].includes(site.layout)
  )
    invalid('디자인')
  const ids = new Set()
  for (const p of site.posts) {
    fields(p, {
      id: 24,
      state: 16,
      title: titleLimit,
      date: 10,
      slug: 64,
      summary: 200,
      category: 32,
      tags: 180,
      body: 50000,
      cover: 16,
      photo: 900000,
      alt: 120,
    })
    if (
      !/^[a-f0-9]{24}$/.test(p.id) ||
      ids.has(p.id) ||
      !['draft', 'published', 'trash'].includes(p.state)
    )
      invalid('글')
    ids.add(p.id)
    if (!Object.hasOwn(drawings, p.cover) && p.cover !== 'photo') invalid('표지')
    if (p.cover === 'photo') checkPhoto(p.photo)
    else if (p.photo || p.alt) invalid('표지')
  }
  return site
}
export function restore(raw) {
  if (byteSize(raw) > LIMIT) invalid('백업 파일')
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    invalid('JSON')
  }
  return validate(data)
}
// Incomplete text may be saved or backed up at any time. Only the public export is gated.
export function issues(site) {
  const messages = []
  const posts = published(site)
  if (!site.title.trim()) messages.push('사이트 이름을 적어 주세요.')
  if (canonical(site.url) === null)
    messages.push('사이트 주소는 경로까지 포함한 HTTPS 주소만 쓸 수 있습니다. 비워 두어도 됩니다.')
  if (!posts.length) messages.push('글을 하나 이상 공개본에 포함해 주세요.')
  const used = new Set()
  posts.forEach((p, i) => {
    const label = p.title.trim() || '제목 없는 글 ' + (i + 1)
    const note = (message) => messages.push(label + ' · ' + message)
    if (!p.title.trim()) note('제목을 적어 주세요.')
    if (!p.body.trim()) note('본문을 적어 주세요.')
    if (!validDate(p.date)) note('날짜를 확인해 주세요.')
    if (!validSlug(p.slug))
      note(
        '주소에는 영문 소문자와 숫자를 쓰고 단어 사이에 -를 넣을 수 있어요. 예약어는 사용할 수 없습니다.',
      )
    else if (used.has(p.slug)) note('같은 주소의 공개 글이 있습니다.')
    if (p.cover === 'photo' && !p.alt.trim()) note('사진 설명을 적어 주세요.')
    if (splitTags(p.tags).length > 12) note('태그는 12개까지 쓸 수 있습니다.')
    used.add(p.slug)
  })
  return messages
}
export function ready(site) {
  validate(site)
  const messages = issues(site)
  if (messages.length) throw Error(messages.join('\n'))
  return { ...site, url: canonical(site.url), posts: published(site) }
}
