// SQLite ที่รันในเบราว์เซอร์ (sql.js) แล้วเก็บไฟล์ฐานข้อมูลไว้ใน IndexedDB ของมือถือ
import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import { SCHEMA, DEFAULT_SETTINGS } from './schema.js'

const IDB_NAME = 'water-bill'
const IDB_STORE = 'files'
const IDB_KEY = 'main.sqlite'

let db = null
let opening = null

function idb (mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(IDB_NAME, 1)
    open.onupgradeneeded = () => open.result.createObjectStore(IDB_STORE)
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction(IDB_STORE, mode)
      const request = action(tx.objectStore(IDB_STORE))
      tx.oncomplete = () => { open.result.close(); resolve(request.result) }
      tx.onabort = () => { open.result.close(); reject(tx.error) }
    }
  })
}

export function initDatabase () {
  opening ??= (async () => {
    const SQL = await initSqlJs({ locateFile: () => wasmUrl })
    const saved = await idb('readonly', (s) => s.get(IDB_KEY))
    db = new SQL.Database(saved)
    db.run(SCHEMA)
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      db.run('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', [key, String(value)])
    }
    // ขอให้เบราว์เซอร์ไม่ลบข้อมูลเองเมื่อพื้นที่เครื่องเหลือน้อย
    navigator.storage?.persist?.()
  })().catch((error) => { opening = null; throw error })
  return opening
}

export function query (sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

export const queryOne = (sql, params) => query(sql, params)[0] ?? null
export const run = (sql, params = []) => db.run(sql, params)

async function persist () {
  await idb('readwrite', (s) => s.put(db.export(), IDB_KEY))
}

// ทุกการแก้ไขข้อมูลต้องผ่านฟังก์ชันนี้ เพื่อให้บันทึกลงเครื่องเสมอ
export async function transaction (work) {
  db.run('BEGIN')
  try {
    work()
    db.run('COMMIT')
  } catch (error) {
    db.run('ROLLBACK')
    throw error
  }
  await persist()
}
