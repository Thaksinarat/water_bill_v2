import { query, queryOne, run, transaction } from './database.js'
import { currentMonthKey } from '../utils/thaiDate.js'

export const listHouses = () => query('SELECT * FROM houses ORDER BY active DESC, sort_order, id')
export const getHouse = (id) => queryOne('SELECT * FROM houses WHERE id = ?', [id])
export const countHouses = () => queryOne('SELECT COUNT(*) AS n FROM houses').n

export function nextSortOrder () {
  return queryOne('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM houses').n
}

export function saveHouse (house) {
  const values = [
    house.name.trim(),
    Number(house.sort_order),
    Number(house.exempt) || 0,
    house.active ? 1 : 0,
    Number(house.start_reading) || 0,
  ]
  return transaction(() => {
    if (!house.id) {
      run(
        `INSERT INTO houses (name, sort_order, exempt, active, start_reading, start_month)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [...values, currentMonthKey()],
      )
      return
    }
    run(
      'UPDATE houses SET name = ?, sort_order = ?, exempt = ?, active = ?, start_reading = ? WHERE id = ?',
      [...values, house.id],
    )
    // การยกเว้นค่าน้ำมีผลตั้งแต่เดือนปัจจุบัน เดือนก่อน ๆ คงยอดเดิม
    run('UPDATE readings SET exempt = ? WHERE house_id = ? AND month >= ?', [
      values[2], house.id, currentMonthKey(),
    ])
  })
}
