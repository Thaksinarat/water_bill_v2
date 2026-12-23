export const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
]

const pad = (n) => String(n).padStart(2, '0')
export const monthKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
export const currentMonthKey = () => monthKey(new Date())
export const todayKey = () => `${currentMonthKey()}-${pad(new Date().getDate())}`

export function shiftMonth (key, delta) {
  const [y, m] = key.split('-').map(Number)
  return monthKey(new Date(y, m - 1 + delta, 1))
}

export function monthLabel (key) {
  const [y, m] = key.split('-').map(Number)
  return `${THAI_MONTHS[m - 1]} ${y + 543}`
}
