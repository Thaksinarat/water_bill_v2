// วาดตารางรายงานเป็นรูปภาพ (แบบเดียวกับตารางใน Excel) สำหรับส่งเข้ากลุ่ม LINE
import { baht } from './calc.js'
import { monthLabel } from './thaiDate.js'

const WIDTH = 1080
const PAD = 36
const ROW = 48
const FONT = "'Noto Sans Thai', Roboto, sans-serif"
// [หัวตาราง, ความกว้าง, ชิด]
const COLUMNS = [
  ['ที่', 66, 'center'], ['ชื่อผู้ใช้', 294, 'left'], ['ก่อนใช้', 130, 'right'],
  ['หลังใช้', 130, 'right'], ['หน่วย', 110, 'right'], ['ค่าน้ำ (5 บาท/หน่วย)', 148, 'right'], ['รวม', 130, 'right'],
]

export function buildReportImage ({ villageName, month, rows, summary }) {
  const done = rows.filter((r) => r.done)
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = 170 + ROW * (done.length + 1) + 386 + 50 * summary.expenses.length
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'middle'

  const text = (value, x, y, { size = 27, bold = false, align = 'left', color = '#14212b', max } = {}) => {
    ctx.font = `${bold ? 700 : 400} ${size}px ${FONT}`
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.fillText(value, x, y, max)
  }
  const fill = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h) }
  const tableRow = (cells, y, options) => {
    let x = PAD - 18
    cells.forEach((cell, i) => {
      const [, w, align] = COLUMNS[i]
      const tx = align === 'left' ? x + 10 : align === 'right' ? x + w - 10 : x + w / 2
      text(String(cell), tx, y + ROW / 2, { ...options, align, max: w - 14 })
      x += w
    })
  }

  fill(0, 0, WIDTH, canvas.height, '#ffffff')
  fill(0, 0, WIDTH, 140, '#0b5c8a')
  text(`ค่าน้ำ${villageName}`, WIDTH / 2, 50, { size: 40, bold: true, align: 'center', color: '#fff', max: WIDTH - 40 })
  text(`ประจำเดือน ${monthLabel(month)}`, WIDTH / 2, 102, { size: 32, align: 'center', color: '#fff' })

  let y = 154
  fill(PAD - 18, y, WIDTH - 36, ROW, '#cfe3ef')
  tableRow(COLUMNS.map((c) => c[0]), y, { bold: true })
  y += ROW
  done.forEach((r, i) => {
    if (i % 2) fill(PAD - 18, y, WIDTH - 36, ROW, '#f1f5f8')
    tableRow(
      [i + 1, r.name, r.prev, r.curr, r.units, r.exempt ? 'ยกเว้น' : baht(r.water), baht(r.total)],
      y,
    )
    y += ROW
  })

  y += 30
  const line = (label, value, options = {}) => {
    text(label, PAD, y + 26, { size: 34, ...options })
    text(`${baht(value)} บาท`, WIDTH - PAD, y + 26, { size: 34, align: 'right', ...options })
    y += 58
  }
  line(`ยอดรวมทั้งหมด (${summary.doneCount} หลัง)`, summary.total, { bold: true })
  text('หักค่าใช้จ่าย', PAD, y + 26, { size: 34, bold: true })
  y += 58
  for (const e of summary.expenses) {
    text(e.label, PAD + 30, y + 22, { size: 30, max: 700 })
    text(`${baht(e.amount)} บาท`, WIDTH - PAD, y + 22, { size: 30, align: 'right' })
    y += 50
  }
  line('รวมค่าใช้จ่าย', summary.expenseTotal)
  fill(PAD - 18, y + 4, WIDTH - 36, 72, '#e3f2e6')
  y += 14
  line('คงเหลือนำฝากธนาคาร', summary.balance, { size: 42, bold: true })
  text(`ยอด "รวม" ของแต่ละบ้าน รวมค่าบำรุงรักษา ${baht(done[0]?.fee ?? 0)} บาทแล้ว`, PAD, y + 40, { size: 24, color: '#4a5a66' })

  const bytes = atob(canvas.toDataURL('image/png').split(',')[1])
  const array = Uint8Array.from(bytes, (c) => c.charCodeAt(0))
  return new File([array], `ค่าน้ำ-${month}.png`, { type: 'image/png' })
}
