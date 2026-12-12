import { validate, uid, restore } from './model.mjs'
const fail = (reason) => new Error(reason)
export const stale =
  '다른 창에서 먼저 바꾼 문서입니다. 내 변경을 사본으로 저장하거나 JSON으로 백업하세요.'
export function openShelf() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('yeobaek@' + location.pathname, 1)
    req.onupgradeneeded = () => {
      for (const name of ['sites', 'catalog', 'prior', 'metadata']) req.result.createObjectStore(name)
    }
    req.onsuccess = () => {
      const db = req.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(fail('다른 탭에서 저장소를 사용하고 있어요.'))
  })
}
export function read(db, name, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(name)
    const records = tx.objectStore(name)
    const req = key ? records.get(key) : records.getAll()
    tx.oncomplete = () => resolve(req.result)
    tx.onabort = () => reject(tx.error)
  })
}
export async function load(db, id, version = 'sites') {
  const record = await read(db, version, id)
  if (!record) throw fail('이 블로그를 찾을 수 없습니다.')
  return { id, revision: record.revision, site: restore(record.raw), time: record.time }
}
export async function remember(db, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('metadata', 'readwrite')
    tx.objectStore('metadata').put(id, 'last')
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
  })
}
// Read the revision and update the content, title index and optional checkpoint atomically.
export function write(db, { id = uid(), revision = 0, site }, operation = 'save') {
  if (operation !== 'delete') validate(site)
  const raw = JSON.stringify(site)
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['sites', 'catalog', 'prior', 'metadata'], 'readwrite')
    const docs = tx.objectStore('sites'),
      index = tx.objectStore('catalog'),
      prior = tx.objectStore('prior')
    const get = docs.get(id)
    let reason, saved
    get.onsuccess = () => {
      const current = get.result
      if ((current?.revision ?? 0) !== revision) {
        reason = fail(stale)
        tx.abort()
        return
      }
      if (operation === 'delete') {
        docs.delete(id)
        index.delete(id)
        prior.delete(id)
        return
      }
      const time = Date.now()
      if (operation === 'checkpoint' && current) prior.put(current, id)
      saved = { id, revision: revision + 1, time }
      docs.put({ ...saved, raw }, id)
      index.put({ ...saved, title: site.title, count: site.posts.length }, id)
      tx.objectStore('metadata').put(id, 'last')
    }
    tx.oncomplete = () => resolve(saved)
    tx.onabort = () => reject(reason || tx.error || fail('저장하지 못했습니다.'))
  })
}
