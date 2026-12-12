// Each scene is self-contained so it also works inside a downloaded page.
function roof(x, y, k, wall, roofColor) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><path fill="${wall}" d="M0 0h118v82H0z"/><path fill="#924332" d="M0 0l23-30 22 30v82H0"/><path fill="${roofColor}" d="M18-36h85l25 37H44z"/><path stroke="#642f25" stroke-width="5" d="M-6 3l27-37L45 2" fill="none"/><path fill="#523c35" d="M57 9h14v24H57zm34 0h14v24H91zM12 9h12v50H12z"/></g>`
}
const birds = `<path d="M0 0q9-5 16 4 6-11 13-11m20-17q8-4 13 3 6-8 12-8m-38 50q7-3 12 3 4-8 11-8" fill="none" stroke="#392f2a" stroke-width="3" stroke-linecap="round"/>`
function coast() {
  return `<path fill="#f3b176" d="M0 0h900v400H0z"/><path fill="#f6bc81" d="M0 60h900v190H0z"/><path fill="#f9cc92" d="M0 145h900v105H0z"/><circle cx="591" cy="179" r="82" fill="#ffefc5"/>
 <path fill="#c66b48" d="M0 141l110-44 71 20 133 87 89 21H0M900 111l-81 19-99 62-112 37h292"/>
 <path fill="#985849" d="M0 122l150 47 105 41 60 12H0M900 134l-82 44-55 30-53 16h190"/>
 <path fill="#3a7274" d="M0 218h900v182H0z"/>
 <path fill="#f6b37b" d="M521 218h146l-16 9-120 2zm6 16h130l-8 8-115 1zM520 250h148l-16 8-126-1zm-18 16h171l-16 7H536zm31 23h140l-16 6-110-1zm36 19h135l-24 6h-91z"/>
 <path stroke="#f2c59d" fill="none" stroke-width="3" d="M305 252h73m19 10h37m289-15h59m-324 36h92m87-18h58m-44 63h60m-207-9h66"/>
 <path fill="#284a4c" d="M900 224l-128 50-80 28-58 3 21 7 154-4 91-24z"/>
 <g transform="translate(725 126)"><path fill="#f8e5c5" d="M0 0h24l13 154h-49z"/><path fill="#b6533a" d="M17 0h9l10 154H16zM-6 8h39V-1H-6zM-7-25h39L12-43z"/><path fill="#423d35" d="M-1-25h27V0H-1zM6 29h7v15H6zm1 43h7v15H7zm0 39h7v15H7z"/><path fill="#ffdb8b" d="M4-21h11v17H4z"/></g>
 <g transform="translate(367 96)">${birds}</g><g transform="translate(477 257)"><path fill="#fdf0c5" d="M0 0v-43L-22 0zM3 0v-27L16 0z"/><path fill="#4a352c" d="M-25 3h45l-10 8h-27z"/></g>
 <path fill="#26433b" d="M0 197l100-34 110 40 146 96 227 91 317-116v126H0"/>
 ${roof(205, 260, 1.1, '#e8aa77', '#b74b34')}${roof(65, 237, 1.4, '#ffd495', '#a54633')}${roof(328, 320, 0.9, '#ffdca5', '#d46540')}${roof(-41, 304, 1.8, '#f4c98d', '#b04d37')}${roof(167, 339, 1.45, '#d08962', '#803d2c')}${roof(750, 347, 1.4, '#d29865', '#87382a')}
 <path fill="#142f2f" d="M0 361Q117 316 269 400H0M380 400q90-39 172-26 61-53 150-42 95-47 198-38v106"/>`
}
function grove() {
  let leaves = '',
    fruit = ''
  for (const [x, y, a, k] of [
    [60, 193, -54, 1],
    [231, 198, 8, 1],
    [320, 204, 138, 0.87],
    [383, 136, 48, 1.12],
    [570, 214, -49, 1],
    [656, 128, 19, 0.94],
    [767, 250, 137, 1.25],
    [674, 271, -8, 1.13],
    [198, 215, 128, 1],
    [318, 311, 203, 1],
    [583, 130, -141, 1],
    [802, 111, -14, 0.98],
    [420, 242, 97, 0.8],
    [339, 71, -56, 0.93],
    [666, 269, 123, 0.9],
    [775, 11, 55, 1],
    [193, 117, -122, 1.2],
    [51, 352, -33, 0.99],
  ]) {
    leaves += `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path fill="${x % 2 ? '#2c6046' : '#416f43'}" d="M0 0Q72-104 196 0Q59 83 0 0"/><path stroke="#b1b06d" stroke-width="2" d="M0 0Q84-7 151 0" fill="none"/></g>`
  }
  for (const [x, y, r] of [
    [195, 176, 79],
    [354, 282, 69],
    [542, 104, 88],
    [654, 305, 72],
    [888, 188, 65],
  ]) {
    fruit += `<g transform="translate(${x} ${y}) scale(${r / 72})"><circle r="72" fill="#ec8a28"/><path fill="#d95a18" d="M-55 47Q57 71 61-39A72 72 0 0 1-55 47"/><path fill="#2e5032" d="M-8-52l-27-16 27 4 14-15 3 15 25-4-22 17 1 14z"/><path fill="none" stroke="#ffbf5f" stroke-width="6" stroke-linecap="round" d="M-38-33l-3 4m-5 16l-1 5m17-5l-1 4"/></g>`
  }
  return `<path fill="#f7e7bc" d="M0 0h900v400H0z"/><path stroke="#493c23" stroke-width="8" fill="none" d="M-5 206Q332 180 975-37M80 197l110-102m123 58l50 79m321-172l-32 193M164 187l189-254"/>${leaves}${fruit}`
}
function night() {
  let skyline = ''
  for (let i = 0; i < 14; i++) {
    let h = 80 + ((i * 121) % 170)
    skyline += `<g transform="translate(${i * 65} ${400 - h})"><path fill="${i % 2 ? '#142839' : '#192f46'}" d="M0 0h65v260H0z"/>`
    for (let j = 14; j < h - 8; j += 24) {
      skyline += `<path fill="${(i * 311 + j) % 7 > 3 ? '#394661' : '#ffbb6e'}" d="M10 ${j}h8v11h-8zm27 0h14v11H37z"/>`
    }
    skyline += '</g>'
  }
  return `<path fill="#2e3e64" d="M0 0h900v400H0z"/><path fill="#5b668e" d="M0 275l122-76 138 43 164-60 149 40 118-67 123 55 86-51v241H0"/><circle cx="569" cy="90" r="47" fill="#ffebae"/>${Array.from({ length: 38 }, (_, i) => `<circle cx="${(i * 633) % 900}" cy="${(i * 73) % 190}" r="${(i % 3) + 0.7}" fill="#fff2c4"/>`).join('')}${skyline}<path stroke="#0d1923" stroke-width="23" d="M0 365h900M229 0v400M681 0v400"/>`
}
function desk() {
  return `<path fill="#e6c796" d="M0 0h900v400H0z"/><path fill="#eeb378" d="M0 0h900v126H0z"/><path fill="#f8e3b4" d="M304 0h436L461 400H18z"/><path fill="#b67353" d="M0 126h900v9H0zM541 0h19L276 400h-20z"/><g transform="translate(99 75) rotate(-14)"><path fill="#64684c" d="M-13 17h327v195H-13z"/><path fill="#e6d6b6" d="M0 0q75-20 151 14Q231-20 303 0v191q-72-15-152 11Q75 176 0 191"/><path fill="#fff4d8" d="M0 0q75-20 151 14v188Q75 176 0 191"/><path fill="none" stroke="#be9168" stroke-width="3" d="M19 37q58-11 113 8M19 56q58-11 113 8M19 75q58-11 113 8M19 94q58-11 113 8M180 38q62-17 102-10M180 57q62-17 102-10M180 76q62-17 102-10"/></g>
 <ellipse fill="#ab7351" cx="660" cy="264" rx="160" ry="70"/><ellipse fill="#315c56" cx="610" cy="246" rx="142" ry="75"/><ellipse fill="none" stroke="#faf2db" stroke-width="22" cx="719" cy="177" rx="50" ry="42"/><path fill="#fffbec" d="M501 128h216q-1 150-109 150T501 128"/><path fill="#e8c99c" d="M580 273q60-20 83-130h53q-6 160-136 130"/><ellipse fill="#f4dfc0" cx="609" cy="127" rx="108" ry="52"/><ellipse fill="#8a4827" cx="609" cy="127" rx="94" ry="42"/><path stroke="#ffefc7" stroke-width="7" stroke-linecap="round" fill="none" d="M551 107q48-21 105-6M591 69q-26-14 0-40M619 66q-20-19 11-49"/>`
}
const scenes = { coast: coast(), grove: grove(), desk: desk(), night: night() }
export function drawing(name) {
  return Object.hasOwn(scenes, name)
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${scenes[name]}</svg>`
    : ''
}
