<template>
  <q-btn unelevated no-caps icon="upload_file" :color="color" :label="label" @click="input.click()">
    <input ref="input" type="file" accept=".json,application/json" hidden @change="onFile" @click.stop>
  </q-btn>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { parseBackup, restoreBackup } from '../../db/backup.js'
import { countHouses } from '../../db/houses.repo.js'
import { resetMonth } from '../../composables/useMonth.js'

defineProps({ label: { type: String, required: true }, color: { type: String, default: 'primary' } })
const emit = defineEmits(['done'])
const $q = useQuasar()
const input = ref(null)

async function apply (data) {
  await restoreBackup(data)
  resetMonth()
  $q.notify({ type: 'positive', message: `นำเข้าแล้ว ${data.houses.length} หลัง` })
  emit('done')
}

async function onFile (event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  try {
    const data = parseBackup(await file.text())
    if (!countHouses()) return await apply(data)
    $q.dialog({
      title: 'แทนที่ข้อมูลทั้งหมด?',
      message: 'ข้อมูลในเครื่องตอนนี้จะถูกลบ แล้วใช้ข้อมูลจากไฟล์แทน',
      ok: { label: 'แทนที่', color: 'negative', noCaps: true, flat: true },
      cancel: { label: 'ยกเลิก', noCaps: true, unelevated: true },
    }).onOk(() => apply(data).catch(showError))
  } catch (error) {
    showError(error)
  }
}
const showError = (error) => $q.notify({ type: 'negative', message: error.message })
</script>
