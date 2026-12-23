<template>
  <q-page class="page-narrow column no-wrap q-gutter-y-md">
    <MonthPicker v-model="month" />
    <q-banner v-if="summary.missing.length" rounded class="bg-orange-2">
      ยังไม่ได้จดอีก <b>{{ summary.missing.length }}</b> หลัง
      <template #action><q-btn flat no-caps label="ไปจดต่อ" to="/" /></template>
    </q-banner>
    <q-banner v-if="negative.length" rounded class="bg-red-2">
      ยอดติดลบ ตรวจเลขมิเตอร์ของ: {{ negative.map((r) => r.name).join(', ') }}
    </q-banner>
    <ExpenseList :items="summary.expenses" :rows="rows" @save="save" @delete="remove" />
    <BalanceSummary :summary="summary" />
    <ShareButtons :village-name="villageName" :month="month" :rows="rows" :summary="summary" />
    <ReportTable :rows="rows" />
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import MonthPicker from '../components/common/MonthPicker.vue'
import ExpenseList from '../components/report/ExpenseList.vue'
import BalanceSummary from '../components/report/BalanceSummary.vue'
import ShareButtons from '../components/report/ShareButtons.vue'
import ReportTable from '../components/report/ReportTable.vue'
import { useMonth } from '../composables/useMonth.js'
import { listMonthRows } from '../db/readings.repo.js'
import { deleteExpense, listExpenses, saveExpense } from '../db/expenses.repo.js'
import { getSettings } from '../db/settings.repo.js'
import { summarize } from '../utils/calc.js'

const $q = useQuasar()
const month = useMonth()
const version = ref(0)
const { villageName } = getSettings()

const rows = computed(() => listMonthRows(month.value))
const summary = computed(() => (version.value, summarize(rows.value, listExpenses(month.value))))
const negative = computed(() => rows.value.filter((r) => r.done && r.units < 0))

async function save (expense) {
  await saveExpense(month.value, expense)
  version.value++
  $q.notify({ type: 'positive', message: 'บันทึกค่าใช้จ่ายแล้ว' })
}

async function remove (id) {
  await deleteExpense(id)
  version.value++
}
</script>
