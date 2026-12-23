<template>
  <q-form class="column q-gutter-y-md" @submit="submit">
    <q-card flat bordered>
      <q-card-section>
        <div class="row items-center justify-between">
          <div>เลขเดือนก่อน</div>
          <q-btn flat dense no-caps color="primary" icon="edit" label="แก้" @click="editPrev = !editPrev" />
        </div>
        <q-input
          v-if="editPrev" v-model="prevText" outlined inputmode="numeric" input-class="text-h5 text-center num"
          hint="ใช้เมื่อเลขเดิมผิด หรือเปลี่ยนมิเตอร์ใหม่"
        />
        <div v-else class="text-h4 num text-center">{{ prevText }}</div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="q-mb-sm text-weight-bold">เลขมิเตอร์เดือนนี้</div>
        <q-input
          ref="input" v-model="currText" outlined autofocus inputmode="numeric" enterkeyhint="done"
          input-class="meter-input text-center num" maxlength="7"
          :error="lower" error-message="น้อยกว่าเลขเดือนก่อน ตรวจเลขอีกครั้ง"
        />
      </q-card-section>
    </q-card>

    <BillPreview :row="row" :bill="bill" />

    <q-btn
      type="submit" unelevated color="primary" size="xl" no-caps icon="save" label="บันทึก"
      :disable="!bill || lower" :loading="saving"
    />
  </q-form>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import BillPreview from './BillPreview.vue'
import { calcBill } from '../../utils/calc.js'

const props = defineProps({
  row: { type: Object, required: true },
  average: { type: Number, default: null },
  saving: Boolean,
})
const emit = defineEmits(['save'])
const $q = useQuasar()

const prevText = ref(String(props.row.prev))
const currText = ref(props.row.done ? String(props.row.curr) : '')
const editPrev = ref(false)

// รับได้ทั้งเลขอารบิกและเลขไทย ค่าอื่นถือว่ายังไม่ถูกต้อง
const toNumber = (text) => {
  const clean = String(text).trim().replace(/[๐-๙]/g, (d) => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d))
  return /^\d+$/.test(clean) ? Number(clean) : null
}
const prev = computed(() => toNumber(prevText.value))
const curr = computed(() => toNumber(currText.value))
const bill = computed(() => {
  if (prev.value === null || curr.value === null || curr.value < prev.value) return null
  return calcBill({ ...props.row, prev: prev.value, curr: curr.value })
})
const lower = computed(() => prev.value !== null && curr.value !== null && curr.value < prev.value)

function submit () {
  if (!bill.value || props.saving) return
  const payload = { ...props.row, prev: prev.value, curr: curr.value }
  const units = bill.value.units
  // ใช้น้ำมากผิดปกติ มักเกิดจากพิมพ์ตัวเลขเกินหรือผิด ให้ยืนยันก่อน
  if (units > 50 && units > 3 * (props.average ?? 0)) {
    $q.dialog({
      title: 'ใช้น้ำเยอะผิดปกติ',
      message: `เดือนนี้ ${units} หน่วย เลขถูกต้องแล้วใช่ไหม?`,
      ok: { label: 'ถูกต้อง บันทึก', noCaps: true, unelevated: true },
      cancel: { label: 'กลับไปแก้', noCaps: true, flat: true },
    }).onOk(() => emit('save', payload))
    return
  }
  emit('save', payload)
}
</script>
