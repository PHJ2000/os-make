import { drawings, themes, published, issues, byteSize, titleLimit, MAX_POSTS } from './model.mjs'
import { esc } from './site.mjs'
import { drawing } from './art.mjs'
const paths = {
  plus: 'M12 5v14M5 12h14',
  down: 'm6 10 6 6 6-6',
  close: 'm6 6 12 12M6 18 18 6',
  book: 'M4 4h7v16H4zm10 1 5-1 3 15-5 1z',
  paper: 'M6 3h9l4 4v14H6zM9 11h7m-7 4h5',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  pc: 'M3 4h18v13H3zm9 13v4m-4 0h8',
  phone: 'M6 2h12v20H6zm5 17h2',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  edit: 'm4 15 12-12 5 5-12 12-5 1zM13 6l5 5',
  copy: 'M9 9h12v12H9zM15 5V3H3v12h2',
  trash: 'M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  design: 'M3 4h18v16H3zm0 5h18M9 9v11',
  eye: 'M2 12Q12-3 22 12 12 27 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  search: 'M3 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0M16 16l5 5',
  check: 'M4 12l5 5L20 6',
  archive: 'M3 4h18v4H3zm2 4v12h14V8M9 12h6',
  help: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 9c0-4 7-4 6 0-.3 2-3 2-3 5m0 3h.01',
  link: 'M9 15l6-6M8 10 5 13a4 4 0 0 0 6 6l3-3m2-2 3-3a4 4 0 0 0-6-6l-3 3',
  photo: 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h1',
  back: 'M20 12H4m7 7-7-7 7-7',
}
export const icon = (key) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
export const mark =
  '<svg class="mark" viewBox="0 0 36 36" aria-hidden="true"><path fill="#c74d2d" d="M2 5 17 9v24L2 29zm17 4 15-4v24l-15 4z"/><path fill="#f5a76e" d="M6 2l12 5v23L6 25z"/><path fill="#953524" d="m18 7 12-5v23l-12 5z"/></svg>'
export const cmd = (code, label, style = '', symbol = '', extra = '') =>
  `<button type="button" data-action="${code}" class="${style}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`
const tool = (code, label, name, extra = '') =>
  cmd(code, '', 'square', name, `title="${label}" aria-label="${label}" ${extra}`)
export const size = (site) => (byteSize(JSON.stringify(site)) / 1024 / 1024).toFixed(2) + ' MB'
export const counts = (site) =>
  site.posts.reduce(
    (a, p) => {
      a[p.state]++
      return a
    },
    { published: 0, draft: 0, trash: 0 },
  )
export const frame = () => `<header class="app-head">
 <div class="word">${mark}<strong>여백</strong></div><button data-action="library" class="picker"><span id="site-name"></span>${icon('down')}</button>
 <span class="spacer"></span><button data-action="save" id="state"><span></span><span id="sync" role="status"></span></button>
 ${tool('help', '사용 안내', 'help')}
 ${cmd('library', '<span>보관함</span>', 'library', 'archive', 'aria-label="보관함"')}
 ${cmd('send', '내보내기', 'primary send', 'upload')}
 </header>
 <div class="workspace">
 <aside id="rail" class="pane" aria-label="글 관리">
 <div class="rail-top">
 ${cmd('new', '새 글 쓰기', 'fill primary', 'plus')}
 <div id="filters"></div>
 <label class="searchbox">${icon('search')}<input id="find" type="search" aria-label="내 글 검색" placeholder="제목, 본문, 태그 찾기" maxlength="100"></label>
 </div>
 <div id="posts"></div>
 ${cmd('theme', '사이트와 디자인', 'settings', 'design')}
 </aside>
 <main id="edit" class="pane"></main>
 <section id="preview" class="pane" aria-label="사이트 미리보기">
 <div class="preview-top">
 <label><select id="mode" aria-label="미리보기 페이지"><option value="article">현재 글</option><option value="home">홈 화면</option><option value="archive">모든 글</option><option value="about">소개</option></select></label>
 <span class="spacer"></span>
 ${tool('pc', '창 너비에 맞게', 'pc', 'aria-pressed="true"')}
 ${tool('mobile', '휴대폰 너비', 'phone', 'aria-pressed="false"')}
 ${tool('large', '미리보기 확대', 'expand')}
 ${tool('small', '편집 화면으로', 'close')}
 </div>
 <div class="stage"><iframe title="블로그 미리보기" sandbox="allow-scripts" referrerpolicy="no-referrer" id="paper"></iframe></div>
 </section>
 </div>
 <nav class="dock" aria-label="작업 화면">
 ${cmd('panel-rail', '글 목록', '', 'book') + cmd('panel-edit', '편집', '', 'edit') + cmd('panel-preview', '미리보기', '', 'eye') + cmd('theme', '디자인', '', 'design')}
 </nav>
 <dialog id="dialog" aria-labelledby="dialog-title"></dialog>
 <p id="snack" role="status" hidden></p><input type="file" id="photo" accept="image/jpeg,image/png,image/webp" hidden><input type="file" id="backup" accept=".json,application/json" hidden>`
export function filters(site, filter) {
  const c = counts(site)
  return [
    ['all', '전체', c.draft + c.published],
    ['draft', '초안', c.draft],
    ['published', '공개본', c.published],
    ['trash', '휴지통', c.trash],
  ]
    .map(([v, label, n]) =>
      cmd('filter-' + v, `${label}<span>${n}</span>`, 'filter', '', `aria-pressed="${filter === v}"`),
    )
    .join('')
}
export function list(site, filter, query, current) {
  const words = query.trim().toLowerCase().normalize().split(/\s+/)
  const items = site.posts.filter(
    (p) =>
      (filter === 'all' ? p.state !== 'trash' : filter === p.state) &&
      words.every((w) =>
        [p.title, p.summary, p.tags, p.category, p.body].join(' ').toLowerCase().normalize().includes(w),
      ),
  )
  return (
    items
      .map((p) =>
        cmd(
          'select-' + p.id,
          `<span class="entry-title">${esc(p.title.trim() || '제목 없는 글')}</span><span class="entry-meta"><span class="pill ${p.state}">${p.state === 'published' ? '공개본' : p.state === 'draft' ? '초안' : '휴지통'}</span>${esc(p.date.replaceAll('-', '.'))}</span>`,
          'entry',
          '',
          current === p.id ? 'aria-current="true"' : '',
        ),
      )
      .join('') || '<p class="empty-msg">해당하는 글이 없습니다.</p>'
  )
}
function field(data, key, label, max, options = {}) {
  const { type = 'text', rows, placeholder = '', help = '', required = false } = options
  const attr = `data-key="${key}" maxlength="${max}" placeholder="${esc(placeholder)}" ${required ? 'required' : ''}`
  return `<label class="field"><span>${label}</span>${rows ? `<textarea ${attr} rows="${rows}">${esc(data[key])}</textarea>` : `<input type="${type}" ${attr} value="${esc(data[key])}">`}${help ? `<small>${help}</small>` : ''}</label>`
}
const pair = (a, b) => `<div class="pair">${a}${b}</div>`
export const photoFields = (p) => `<div class="covers">${Object.entries(drawings)
  .map(([key, name]) =>
    cmd(
      'art-' + key,
      key === 'none' ? '없음' : drawing(key),
      'cover',
      '',
      `aria-label="${name}" title="${name}" aria-pressed="${p.cover === key}"`,
    ),
  )
  .join('')}
${cmd('photo', '사진', 'cover photo', 'photo', 'aria-pressed="' + (p.cover === 'photo') + '"')}</div>
${p.cover === 'photo' ? field(p, 'alt', '사진 설명', 120, { placeholder: '사진에서 중요한 장면을 적어 주세요.', required: true, help: '표지를 바꾸면 기존 사진이 삭제됩니다.' }) : ''}`
const markTools = [
  ['heading', 'H2', '소제목'],
  ['strong', '<b>B</b>', '굵게'],
  ['italic', '<i>I</i>', '기울임'],
  ['quote', '❞', '인용'],
  ['ul', '☷', '목록'],
  ['code', '&lt;/&gt;', '코드'],
  ['link', icon('link'), '링크'],
]
export function chars(p) {
  return p.body.replace(/\s/g, '').length.toLocaleString('ko-KR') + '자 · 공백 제외'
}
export function editor(p) {
  if (!p)
    return `<div class="blank">${mark}<h1>첫 글을 시작해 보세요.</h1><p>글을 쓰거나 보관함에서 기존 블로그를 열 수 있습니다.</p>${cmd('new', '새 글 쓰기', 'primary', 'plus')}${cmd('library', '보관함', '', 'archive')}</div>`
  if (p.state === 'trash')
    return `<div class="blank"><h1>${esc(p.title || '제목 없는 글')}</h1><p>휴지통에 있는 글은 공개 파일에서 빠집니다. 초안으로 복구하면 편집할 수 있습니다.</p>${cmd('recover', '초안으로 복구', 'primary', 'back')}${cmd('erase', '영구 삭제', 'danger', 'trash')}</div>`
  return `<div class="edit-bar"><h1>글 편집</h1><label class="switch"><input id="include" type="checkbox" ${p.state === 'published' ? 'checked' : ''}><span>공개본 포함</span></label>
 ${tool('duplicate', '초안으로 복제', 'copy') + tool('trash', '휴지통으로 이동', 'trash')}</div>
 <div class="edit-scroll">
 <label class="titleinput"><textarea data-key="title" rows="1" aria-label="글 제목" maxlength="${titleLimit}" placeholder="글 제목">${esc(p.title)}</textarea></label>
 ${field(p, 'summary', '한 줄 소개', 200, { placeholder: '목록에 보여 줄 짧은 요약' })}
 ${pair(field(p, 'date', '날짜', 10, { type: 'date' }), field(p, 'category', '분류', 32, { placeholder: '여행, 작업 일지 등' }))}
 <div class="field"><span>표지</span><div id="covers">${photoFields(p)}</div></div>
 <div class="body-field">
 <div class="toolbar" aria-label="마크다운 서식" role="group">
 ${markTools.map(([code, txt, label]) => cmd('mark-' + code, txt, 'square', '', `title="${label}" aria-label="${label}"`)).join('')}
 <span class="spacer"></span>${tool('help', '마크다운 사용법', 'help')}</div>
 <textarea data-key="body" rows="10" aria-label="본문" maxlength="50000" placeholder="이야기를 적어 보세요. 마크다운으로 꾸밀 수 있어요.">${esc(p.body)}</textarea>
 <div class="meter"><span>Markdown</span><span id="chars">${chars(p)}</span></div>
 </div>
 ${field(p, 'tags', '태그', 180, { placeholder: '쉼표로 구분, 최대 12개' })}
 ${field(p, 'slug', '글 주소', 64, { help: '영문 소문자와 숫자, 단어 사이에는 -를 사용합니다. 공개 후 주소를 바꾸면 기존 링크가 끊어질 수 있습니다.' })}
 <p class="hint">공개본에 포함한 글은 표시 날짜와 관계없이 다음 HTML과 ZIP에 들어갑니다. 예약 발행이나 자동 업로드는 없습니다.</p>
 </div>`
}
const choice = (key, items, current) =>
  `<div class="choices">${Object.entries(items)
    .map(([v, title]) =>
      cmd('choose-' + key + '-' + v, title, 'option', '', `aria-pressed="${v === current}"`),
    )
    .join('')}</div>`
export function stylePage(site) {
  return `<div class="edit-bar">${tool('return', '글 편집으로 돌아가기', 'back')}<h1>사이트와 디자인</h1></div>
 <div class="edit-scroll">
 ${field(site, 'title', '블로그 이름', 48, { required: true })}
 ${field(site, 'subtitle', '홈의 머리말', 140, { placeholder: '여기는 어떤 공간인가요?' })}
 <div class="field"><span>색상</span><div class="swatches">${Object.entries(themes)
   .map(([v, [title, bg, ink, hot, line]]) =>
     cmd(
       'choose-theme-' + v,
       `<span class="chips">${[bg, line, hot, ink].map((c) => `<i style="background:${c}"></i>`).join('')}</span>${title}`,
       'swatch',
       '',
       `aria-pressed="${v === site.theme}"`,
     ),
   )
   .join('')}</div></div>
 <div class="field"><span>글 목록</span>${choice('layout', { feature: '첫 글 강조', grid: '바둑판', list: '한 줄씩' }, site.layout)}</div>
 <div class="field"><span>제목 글꼴</span>${choice('type', { serif: '명조', sans: '고딕' }, site.type)}</div>
 ${field(site, 'author', '필명', 48, { placeholder: '비워 두면 블로그 이름 사용' })}
 ${field(site, 'about', '소개 페이지', 8000, { rows: 5, placeholder: '마크다운으로 자신을 소개하세요.' })}
 ${field(site, 'url', '배포 주소 (선택)', 250, { type: 'url', placeholder: 'https://example.org/blog', help: 'ZIP에 RSS, 사이트맵, 대표 주소를 넣을 때만 필요합니다. 경로가 있다면 함께 적어 주세요.' })}
 </div>`
}
export function modal(title, body) {
  return `<div class="dialog-top"><h2 id="dialog-title">${title}</h2>${tool('close', '닫기', 'close')}</div><div class="dialog-body">${body}</div>`
}
export const box = (title, copy, controls) =>
  `<div class="box"><h3>${title}</h3><p>${copy}</p><div class="actions">${controls}</div></div>`
export function library(site, catalog, active, prior, unsaved) {
  const activeTitle = esc(site.title.trim() || '이름 없는 블로그')
  return modal(
    '보관함',
    `<p class="hint">이 브라우저에만 저장됩니다. 기기를 옮기거나 사이트 데이터를 지우기 전에 JSON 백업을 받아 두세요.</p>
 ${unsaved ? '<p class="alert">저장하지 못한 변경이 있습니다. 이동하기 전에 사본을 저장하거나 백업해 주세요.</p>' : ''}
 ${box(activeTitle, `${site.posts.length} / ${MAX_POSTS}편 · ${size(site)} / 12 MB · 초안과 휴지통도 담깁니다.`, cmd('backup', 'JSON 백업', 'primary', 'download') + cmd('fork', '사본 저장', '', 'copy'))}
 <div class="actions library-actions">${cmd('blank', '새 블로그', '', 'plus') + cmd('import', '백업 열기', '', 'upload') + cmd('sample', '예제 복사', '', 'book')}</div>
 <h3>이 기기의 블로그</h3>
 ${
   catalog
     .sort((a, b) => b.time - a.time)
     .map(
       (
         item,
       ) => `<div class="libitem"><div><strong>${esc(item.title.trim() || '이름 없는 블로그')}</strong><p>${item.count}편 · ${esc(new Date(item.time).toLocaleString('ko-KR'))}</p></div>
 ${item.id === active && !unsaved ? '<span class="pill published">사용 중</span>' : cmd('open-' + item.id, item.id === active ? '다시 열기' : '열기')}
 ${item.id !== active ? tool('remove-' + item.id, '블로그 삭제', 'trash') : ''}</div>`,
     )
     .join('') || '<p>아직 저장된 블로그가 없습니다.</p>'
 }
 ${box('복원 지점', prior ? '저장 시점 ' + esc(new Date(prior.time).toLocaleString('ko-KR')) + ' · 사본으로 엽니다.' : '현재 블로그의 버전 한 개를 따로 보관합니다. 새로 기록하면 이전 지점이 바뀝니다.', cmd('checkpoint', prior ? '지점 갱신' : '현재 버전 기록') + (prior ? cmd('rollback', '이전 버전 복사') : ''))}
 `,
  )
}
export function outputs(site) {
  const c = counts(site)
  const errors = issues(site)
  const flags = errors.length ? 'disabled' : ''
  return modal(
    '내보내기',
    `<p class="hint">파일이 내 기기에 다운로드됩니다. 인터넷에 올리려면 별도의 호스팅이 필요합니다.</p>
 <div class="box"><h3>공개본 ${c.published}편</h3><p>초안 ${c.draft}편과 휴지통 ${c.trash}편은 공개 파일에서 빠집니다. 홈과 소개, 필명, 사진 및 링크도 확인해 주세요.</p>
 <details><summary>포함할 글 확인</summary><ul>${published(site)
   .map((p) => '<li>' + esc(p.title || '제목 없는 글') + '</li>')
   .join('')}</ul></details>
 ${errors.length ? `<ul class="alert">${errors.map((m) => '<li>' + esc(m) + '</li>').join('')}</ul>` : ''}
 </div>
 ${box('한 파일로 읽기', '전체 글을 담은 HTML입니다. 파일 하나만 복사해 브라우저에서 열 수 있습니다.', cmd('html', 'HTML 받기', 'primary', 'download', flags))}
 ${box('정적 사이트', '홈과 개별 글, 검색 목록, 소개 및 404 페이지를 담습니다. ' + (site.url ? '배포 주소로 RSS와 사이트맵도 만듭니다.' : '사이트에 배포 주소를 적으면 RSS와 사이트맵도 만듭니다.'), cmd('zip', '사이트 ZIP 받기', 'primary', 'download', flags))}
 ${box('편집용 백업 · 비공개 보관', '초안과 휴지통까지 담은 평문 JSON입니다. 보관함에서 사본으로 다시 열 수 있습니다.', cmd('backup', 'JSON 백업', '', 'archive'))}`,
  )
}
export function guide() {
  return modal(
    '여백 사용 안내',
    `<p class="hint">처음 보이는 ‘창가의 기록’은 연습용 블로그입니다. 수정하거나 보관함에서 빈 블로그를 만드세요.</p>
 <h3>글을 쓰고 공개본 만들기</h3>
 <ol><li>새 글을 쓰고 ‘공개본 포함’을 켭니다. 복제하거나 휴지통에서 꺼낸 글은 다시 초안에서 시작합니다.</li>
 <li>사이트와 디자인에서 필명, 소개, 색상, 폰트와 목록을 정합니다. 미리보기의 위쪽 메뉴에서 현재 글, 홈, 소개를 전환할 수 있습니다.</li>
 <li>내보내기에서 포함할 글을 확인하고 HTML이나 사이트 ZIP을 받습니다. ZIP을 풀어 index.html을 열어 보세요. 정적 웹 호스팅에 올릴 때는 폴더 구조를 유지하세요.</li></ol>
 <h3>마크다운 예시</h3>
 <pre>## 소제목
**굵게** 또는 *기울임*
&gt; 인용문
- 목록
[읽어 보기](https://example.org)</pre>
 <p>HTML은 문자로 표시합니다. 외부 이미지를 불러오지 않습니다. HTTP·HTTPS 링크는 내보낸 파일에서 열립니다.</p>
 <h3>사진과 보관</h3>
 <p>JPEG, PNG, 정지 WebP를 최대 10 MB·2,500만 화소까지 엽니다. 사진은 긴 변 최대 1,600픽셀의 JPEG로 다시 저장됩니다. 직접 배포할 권한이 있는 글과 사진만 사용하세요.</p>
 <p>저장소는 현재 브라우저와 주소에 연결됩니다. 파일 위치를 바꾸거나 시크릿 창을 닫으면 기록에 접근할 수 없을 수 있습니다. JSON 백업은 암호화되지 않습니다.</p>
 <p>Ctrl 또는 ⌘ + S로 저장하고 B, I로 본문 서식을 지정하세요. 내보내기 전에는 복원 지점을 기록해 두세요.</p>
 <details><summary>여백 1.0 · 사용한 공개 소프트웨어</summary><pre id="notice"></pre></details>`,
  )
}
