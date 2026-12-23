import { ref } from 'vue'
import { latestReadingMonth, listMonthRows } from '../db/readings.repo.js'
import { currentMonthKey } from '../utils/thaiDate.js'

// เดือนที่กำลังทำงาน ใช้ร่วมกันทุกหน้า
const month = ref(null)

export function useMonth () {
  if (!month.value) {
    // ถ้าเดือนล่าสุดยังจดไม่ครบ ให้กลับไปทำต่อ ไม่ข้ามไปเดือนใหม่
    const latest = latestReadingMonth()
    const unfinished = latest && latest < currentMonthKey() && listMonthRows(latest).some((r) => !r.done)
    month.value = unfinished ? latest : currentMonthKey()
  }
  return month
}

export const resetMonth = () => { month.value = null }
