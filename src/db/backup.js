import { query, run, transaction } from './database.js'
import { setSetting, getSettings } from './settings.repo.js'
import { todayKey } from '../utils/thaiDate.js'
import { shareOrDownload } from '../utils/share.js'

export async function exportBackup () {
  const s = getSettings()
  const data = {
    app: 'water-bill',
    version: 1,
    settings: { village_name: s.villageName, rate: s.rate, fee: s.fee },
    houses: query('SELECT * FROM houses'),
    readings: query('SELECT * FROM readings'),
    expenses: query('SELECT * FROM expenses'),
  }
  const file = new File([JSON.stringify(data)], `ค่าน้ำ-สำรอง-${todayKey()}.json`, {
    type: 'application/json',
  })
  const result = await shareOrDownload(file)
  if (result !== 'cancelled') await transaction(() => setSetting('last_backup', todayKey()))
  return result
}

const isMonth = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)

export function parseBackup (text) {
  let data
  try { data = JSON.parse(text) } catch { data = null }
  const ok =
    data?.app === 'water-bill' &&
    Array.isArray(data.houses) && data.houses.every((h) => h.id && h.name) &&
    Array.isArray(data.readings) &&
    data.readings.every((r) => isMonth(r.month) && [r.house_id, r.prev, r.curr, r.rate, r.fee].every(Number.isFinite)) &&
    (data.expenses ?? []).every((e) => isMonth(e.month) && e.label && Number.isFinite(e.amount))
  if (!ok) throw new Error('ไฟล์นี้ไม่ใช่ไฟล์ข้อมูลค่าน้ำ')
  return data
}

// แทนที่ข้อมูลทั้งหมดด้วยข้อมูลจากไฟล์
export function restoreBackup (data) {
  return transaction(() => {
    run('DELETE FROM readings')
    run('DELETE FROM houses')
    run('DELETE FROM expenses')
    const firstMonth = {}
    for (const r of data.readings) {
      run('INSERT INTO readings (month, house_id, prev, curr, rate, fee, exempt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [r.month, r.house_id, r.prev, r.curr, r.rate, r.fee, Number(r.exempt) || 0])
      if (!firstMonth[r.house_id] || r.month < firstMonth[r.house_id]) firstMonth[r.house_id] = r.month
    }
    for (const h of data.houses) {
      run(
        `INSERT INTO houses (id, name, sort_order, exempt, active, start_reading, start_month)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [h.id, h.name, h.sort_order ?? h.id, Number(h.exempt) || 0, h.active === 0 ? 0 : 1,
          h.start_reading ?? 0, h.start_month || firstMonth[h.id] || ''],
      )
    }
    // ไฟล์สำรองรุ่นก่อนเก็บค่าไฟไว้ใน months
    const oldElectricity = (data.months ?? [])
      .filter((m) => m.electricity != null)
      .map((m) => ({ month: m.month, label: 'ค่าไฟ', amount: m.electricity }))
    for (const e of [...oldElectricity, ...(data.expenses ?? [])]) {
      run('INSERT INTO expenses (month, label, amount) VALUES (?, ?, ?)', [e.month, e.label, e.amount])
    }
    for (const [key, value] of Object.entries(data.settings ?? {})) setSetting(key, value)
  })
}
