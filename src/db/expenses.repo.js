import { query, queryOne, run, transaction } from './database.js'

export const listExpenses = (month) =>
  query('SELECT id, label, amount FROM expenses WHERE month = ? ORDER BY id', [month])

// จำนวนเงินครั้งล่าสุดของรายการชื่อเดียวกัน ใช้เติมให้อัตโนมัติ (เช่น ค่าบริการ)
export const lastAmount = (label) =>
  queryOne('SELECT amount FROM expenses WHERE label = ? ORDER BY month DESC, id DESC LIMIT 1', [label])
    ?.amount ?? null

export const saveExpense = (month, { id, label, amount }) =>
  transaction(() => {
    if (id) run('UPDATE expenses SET label = ?, amount = ? WHERE id = ?', [label, amount, id])
    else run('INSERT INTO expenses (month, label, amount) VALUES (?, ?, ?)', [month, label, amount])
  })

export const deleteExpense = (id) =>
  transaction(() => run('DELETE FROM expenses WHERE id = ?', [id]))
