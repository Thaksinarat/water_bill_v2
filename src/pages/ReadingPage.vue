<template>
  <q-page class="page-narrow column no-wrap q-gutter-y-md">
    <template v-if="row">
      <div class="text-center">
        <div class="text-muted">{{ monthLabel(month) }} · หลังที่ {{ index + 1 }} จาก {{ rows.length }}</div>
        <div class="text-h4 text-weight-bold">{{ row.name }}</div>
        <q-badge v-if="row.exempt" color="primary" class="q-pa-sm">{{ exemptLabel(row.exempt) }}</q-badge>
      </div>

      <ReadingForm
        :key="`${month}-${row.id}-${version}`" :row="row" :average="averageUnits(row.id, month)"
        :saving="saving" @save="save"
      />

      <div class="row q-col-gutter-sm">
        <div class="col-6">
          <q-btn outline no-caps class="full-width" icon="chevron_left" label="หลังก่อน" :disable="index === 0" @click="go(rows[index - 1])" />
        </div>
        <div class="col-6">
          <q-btn outline no-caps class="full-width" icon-right="chevron_right" label="ข้ามไป" :disable="index === rows.length - 1" @click="go(rows[index + 1])" />
        </div>
      </div>
      <q-btn v-if="row.done" flat no-caps color="negative" icon="delete" label="ลบเลขที่จดของบ้านนี้" @click="remove" />
    </template>
  </q-page>
</template>

<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import ReadingForm from '../components/reading/ReadingForm.vue'
import { useMonth } from '../composables/useMonth.js'
import { averageUnits, deleteReading, listMonthRows, saveReading } from '../db/readings.repo.js'
import { baht, calcBill, exemptLabel } from '../utils/calc.js'
import { monthLabel } from '../utils/thaiDate.js'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const month = useMonth()
const version = ref(0)
const saving = ref(false)

const rows = computed(() => (version.value, listMonthRows(month.value)))
const index = computed(() => rows.value.findIndex((r) => r.id === Number(route.params.houseId)))
const row = computed(() => rows.value[index.value])
watchEffect(() => { if (route.params.houseId && !row.value) router.replace('/') })

const go = (target) => router.replace(`/read/${target.id}`)

async function save (payload) {
  saving.value = true
  try {
    await saveReading(month.value, payload)
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'บันทึกไม่สำเร็จ ลองอีกครั้ง' })
    return
  } finally {
    saving.value = false
  }
  $q.notify({ type: 'positive', message: `บันทึก ${payload.name} : ${baht(calcBill(payload).total)} บาท` })
  const from = index.value
  version.value++
  // ไปบ้านถัดไปที่ยังไม่ได้จด (วนกลับมาต้นรายการถ้ามีที่ข้ามไว้)
  const next = [...rows.value.slice(from + 1), ...rows.value.slice(0, from)].find((r) => !r.done)
  if (next) go(next)
  else router.replace('/report')
}

function remove () {
  $q.dialog({
    title: 'ลบเลขที่จด?',
    message: `${row.value.name} เดือน${monthLabel(month.value)}`,
    ok: { label: 'ลบ', color: 'negative', noCaps: true, flat: true },
    cancel: { label: 'ยกเลิก', noCaps: true, unelevated: true },
  }).onOk(async () => {
    await deleteReading(month.value, row.value.id)
    version.value++
  })
}
</script>
