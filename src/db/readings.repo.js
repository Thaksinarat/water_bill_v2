import { query, queryOne, run, transaction } from './database.js'
import { getSettings } from './settings.repo.js'
import { calcBill } from '../utils/calc.js'

// หนึ่งแถว = บ้าน 1 หลังในเดือนนั้น (curr เป็น null ถ้ายังไม่ได้จด)
export function listMonthRows (month) {
  const rows = query(
    `SELECT h.id, h.name, h.sort_order, h.start_reading, h.active,
            r.curr, r.rate, r.fee,
            COALESCE(r.exempt, h.exempt) AS exempt,
            COALESCE(r.prev,
              (SELECT p.curr FROM readings p
                WHERE p.house_id = h.id AND p.month < ?
                ORDER BY p.month DESC LIMIT 1),
              h.start_reading) AS prev
       FROM houses h
       LEFT JOIN readings r ON r.house_id = h.id AND r.month = ?
      WHERE r.house_id IS NOT NULL OR (h.active = 1 AND h.start_month <= ?)
      ORDER BY h.sort_order, h.id`,
    [month, month, month],
  )
  const settings = getSettings()
  return rows.map((row) => {
    const done = row.curr !== null
    const rate = done ? row.rate : settings.rate
    const fee = done ? row.fee : settings.fee
    const exempt = row.exempt === 1
    return {
      ...row, rate, fee, exempt, done,
      ...(done ? calcBill({ prev: row.prev, curr: row.curr, rate, fee, exempt }) : {}),
    }
  })
}

// หน่วยเฉลี่ย 3 เดือนก่อนหน้า ใช้เตือนเมื่อพิมพ์เลขผิดปกติ
export function averageUnits (houseId, month) {
  const row = queryOne(
    `SELECT AVG(curr - prev) AS avg FROM
       (SELECT curr, prev FROM readings
         WHERE house_id = ? AND month < ? AND curr >= prev
         ORDER BY month DESC LIMIT 3)`,
    [houseId, month],
  )
  return row?.avg ?? null
}

export function saveReading (month, { id, prev, curr, rate, fee, exempt }) {
  return transaction(() => {
    const old = queryOne('SELECT curr FROM readings WHERE month = ? AND house_id = ?', [month, id])
    run(
      `INSERT OR REPLACE INTO readings (month, house_id, prev, curr, rate, fee, exempt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [month, id, prev, curr, rate, fee, exempt ? 1 : 0],
    )
    // แก้เลขย้อนหลัง: เลข "ก่อนใช้" ของเดือนถัดไปต้องเปลี่ยนตาม
    if (old) {
      run(
        `UPDATE readings SET prev = ?
          WHERE house_id = ? AND prev = ?
            AND month = (SELECT MIN(month) FROM readings WHERE house_id = ? AND month > ?)`,
        [curr, id, old.curr, id, month],
      )
    }
  })
}

export const deleteReading = (month, houseId) =>
  transaction(() => run('DELETE FROM readings WHERE month = ? AND house_id = ?', [month, houseId]))

export const latestReadingMonth = () =>
  queryOne('SELECT MAX(month) AS month FROM readings')?.month ?? null
