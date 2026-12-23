// กติกาคิดเงินทั้งหมดอยู่ในไฟล์นี้
// รูปแบบการยกเว้น (เก็บในคอลัมน์ exempt)
export const EXEMPT = { NONE: 0, WATER: 1, ALL: 2 } // WATER = เก็บแค่ค่าบำรุง, ALL = ไม่เก็บเลย
export const exemptLabel = (exempt) =>
  ({ [EXEMPT.WATER]: 'ยกเว้นค่าน้ำ', [EXEMPT.ALL]: 'ยกเว้นค่าน้ำทั้งหมด' })[exempt] ?? ''

export function calcBill ({ prev, curr, rate, fee, exempt }) {
  const units = curr - prev
  const water = exempt ? 0 : units * rate
  // แยกจาก fee เพื่อให้ราคาค่าบำรุงที่บันทึกไว้ไม่หาย เมื่อยกเลิกการยกเว้นภายหลัง
  const feeCharged = exempt === EXEMPT.ALL ? 0 : fee
  return { units, water, feeCharged, total: water + feeCharged }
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
    fees: sum('feeCharged'),
    total,
    expenses: items,
    expenseTotal,
    balance: Math.round((total - expenseTotal) * 100) / 100,
  }
}

export const baht = (n) => Number(n).toLocaleString('th-TH', { maximumFractionDigits: 2 })
