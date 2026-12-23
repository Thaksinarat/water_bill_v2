import { baht, exemptLabel } from './calc.js'
import { monthLabel } from './thaiDate.js'

export function buildReportText ({ villageName, month, rows, summary }) {
  const lines = [
    `💧 ${villageName}`,
    `สรุปค่าน้ำประจำเดือน ${monthLabel(month)}`,
    '',
    `จดแล้ว ${summary.doneCount} หลัง ใช้น้ำรวม ${baht(summary.units)} หน่วย`,
    `ค่าน้ำ ${baht(summary.water)} บาท`,
    `ค่าบำรุงรักษา ${baht(summary.fees)} บาท`,
    `ยอดรวมทั้งหมด ${baht(summary.total)} บาท`,
    '',
    'หักค่าใช้จ่าย',
    ...(summary.expenses.length
      ? summary.expenses.map((e) => `- ${e.label} ${baht(e.amount)} บาท`)
      : ['- ไม่มี']),
    `รวมค่าใช้จ่าย ${baht(summary.expenseTotal)} บาท`,
    `✅ คงเหลือนำฝากธนาคาร (บัญชีประปาหมู่บ้าน) ${baht(summary.balance)} บาท`,
    '',
    'รายละเอียดแต่ละบ้าน',
    ...rows.filter((r) => r.done).map(
      (r, i) => `${i + 1}. ${r.name} : ${r.units} หน่วย = ${baht(r.total)} บาท${r.exempt ? ` (${exemptLabel(r.exempt)})` : ''}`,
    ),
  ]
  return lines.join('\n')
}
