<template>
  <div class="column q-gutter-y-md">
    <q-btn
      unelevated color="green-9" size="lg" no-caps icon="image" label="ส่งรูปรายงานเข้า LINE"
      :disable="blocked" @click="confirmThen(showImage)"
    />
    <q-btn
      outline color="primary" no-caps icon="content_copy" label="คัดลอกข้อความสรุป"
      :disable="blocked" @click="confirmThen(copyText)"
    />

    <q-dialog v-model="preview" maximized>
      <q-card class="column no-wrap">
        <q-card-actions class="row q-col-gutter-sm q-pa-sm">
          <div class="col-4"><q-btn flat no-caps class="full-width" icon="close" label="ปิด" v-close-popup /></div>
          <div class="col-8">
            <q-btn unelevated no-caps color="green-9" class="full-width" icon="send" label="ส่งรูปนี้" @click="send" />
          </div>
        </q-card-actions>
        <q-card-section class="col scroll q-pa-sm">
          <img :src="imageUrl" alt="รายงานค่าน้ำ" style="width: 100%; max-width: 640px; display: block; margin: auto">
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { copyToClipboard, useQuasar } from 'quasar'
import { buildReportImage } from '../../utils/reportImage.js'
import { buildReportText } from '../../utils/reportText.js'
import { shareOrDownload } from '../../utils/share.js'

const props = defineProps({
  villageName: { type: String, required: true },
  month: { type: String, required: true },
  rows: { type: Array, required: true },
  summary: { type: Object, required: true },
})
const $q = useQuasar()
const preview = ref(false)
const imageUrl = ref('')
let file = null

const blocked = computed(() => !props.summary.doneCount)

// เตือนก่อนส่ง ถ้าเดือนนี้ยังไม่ได้ใส่ค่าใช้จ่ายเลย
function confirmThen (action) {
  if (props.summary.expenses.length) return confirmMissing(action)
  $q.dialog({
    title: 'ยังไม่ได้ใส่ค่าใช้จ่าย',
    message: 'เดือนนี้ไม่มีค่าใช้จ่ายให้หักเลยใช่ไหม?',
    ok: { label: 'ใช่ ไม่มี', noCaps: true, flat: true },
    cancel: { label: 'กลับไปใส่', noCaps: true, unelevated: true },
  }).onOk(() => confirmMissing(action))
}

function confirmMissing (action) {
  const { missing } = props.summary
  if (!missing.length) return action()
  const names = missing.slice(0, 5).map((r) => r.name).join(', ')
  $q.dialog({
    title: `ยังไม่ได้จด ${missing.length} หลัง`,
    message: `${names}${missing.length > 5 ? ' …' : ''} — ยอดรวมจะยังไม่ครบ ต้องการส่งเลยไหม?`,
    ok: { label: 'ส่งเลย', noCaps: true, flat: true },
    cancel: { label: 'ยังไม่ส่ง', noCaps: true, unelevated: true },
  }).onOk(action)
}

const clearUrl = () => imageUrl.value && URL.revokeObjectURL(imageUrl.value)
onBeforeUnmount(clearUrl)

function showImage () {
  clearUrl()
  file = buildReportImage(props)
  imageUrl.value = URL.createObjectURL(file)
  preview.value = true
}

async function send () {
  if (await shareOrDownload(file) === 'downloaded') {
    $q.notify({ type: 'positive', message: 'บันทึกรูปลงเครื่องแล้ว เปิด LINE แล้วเลือกรูปนี้ส่งได้เลย' })
  }
}

async function copyText () {
  try {
    await copyToClipboard(buildReportText(props))
    $q.notify({ type: 'positive', message: 'คัดลอกแล้ว ไปวางใน LINE ได้เลย' })
  } catch {
    $q.notify({ type: 'negative', message: 'คัดลอกไม่สำเร็จ ลองใช้ปุ่มส่งรูปแทน' })
  }
}
</script>
