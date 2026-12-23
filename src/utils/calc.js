// กติกาคิดเงินทั้งหมดอยู่ในไฟล์นี้
export function calcBill ({ prev, curr, rate, fee, exempt }) {
  const units = curr - prev
  const water = exempt ? 0 : units * rate
  return { units, water, total: water + fee }
}

export function summarize (rows, expenses) {
  const done = rows.filter((r) => r.done)
  const sum = (key) => done.reduce((acc, r) => acc + r[key], 0)
  const total = sum('total')
  const items = expenses ?? []
  // รวมเป็นสตางค์ เพื่อไม่ให้ทศนิยมคลาดเคลื่อน
  const expenseTotal = items.reduce((acc, e) => acc + Math.round(e.amount * 100), 0) / 100
  return {
    count: rows.length,
    doneCount: done.length,
    missing: rows.filter((r) => !r.done),
    units: sum('units'),
    water: sum('water'),
    fees: sum('fee'),
    total,
    expenses: items,
    expenseTotal,
    balance: Math.round((total - expenseTotal) * 100) / 100,
  }
}

export const baht = (n) => Number(n).toLocaleString('th-TH', { maximumFractionDigits: 2 })
