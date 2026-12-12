import { readFile, writeFile, stat } from 'node:fs/promises'
import { restore, example, LIMIT } from './model.mjs'
import { standalone } from './site.mjs'
import { siteZip } from './files.mjs'
const [source, path, ...other] = process.argv.slice(2)
if (!source || other.length || !/\.(?:html|zip)$/.test(path || '')) {
  console.error('사용법  npm run export -- <백업.json | --example> <새 파일.html | 새 파일.zip>')
  process.exitCode = 2
} else {
  try {
    if (source !== '--example' && (await stat(source)).size > LIMIT)
      throw Error('백업은 최대 12 MB입니다.')
    const site = source === '--example' ? example() : restore(await readFile(source, 'utf8'))
    await writeFile(path, path.endsWith('.html') ? standalone(site) : siteZip(site), {
      flag: 'wx',
      mode: 0o600,
    })
    console.log(
      '공개 글 ' + site.posts.filter((p) => p.state === 'published').length + '편을 담았습니다.',
    )
  } catch (err) {
    console.error(
      err.code === 'EEXIST' ? '같은 이름의 파일이 이미 있습니다. 다른 이름을 사용하세요.' : err.message,
    )
    process.exitCode = 1
  }
}
