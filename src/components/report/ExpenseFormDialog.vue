<template>
  <q-dialog v-model="open" position="bottom">
    <q-card style="width: 100%; max-width: 640px">
      <q-form @submit="submit">
        <q-card-section class="column q-gutter-y-md">
          <div class="text-h6">{{ form.id ? 'แก้ไขค่าใช้จ่าย' : 'เพิ่มค่าใช้จ่าย' }}</div>
          <q-select
            v-if="form.transfer" v-model="house" outlined label="เลือกบ้านที่โอนแล้ว" behavior="dialog"
            :options="houseOptions" @update:model-value="pickHouse"
          >
            <template #no-option>
              <q-item><q-item-section>ไม่มีบ้านให้เลือก (ต้องจดเลขก่อน)</q-item-section></q-item>
            </template>
          </q-select>
          <q-input v-model="form.label" outlined label="รายการ" maxlength="40" />
          <q-input v-model="form.amount" outlined inputmode="decimal" label="จำนวนเงิน (บาท)" input-class="text-h5 num" />
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="ยกเลิก" v-close-popup />
          <q-btn unelevated no-caps color="primary" label="บันทึก" type="submit" :disable="!valid" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { baht } from '../../utils/calc.js'

const open = defineModel({ type: Boolean, required: true })
const props = defineProps({
  expense: { type: Object, default: null },
  rows: { type: Array, required: true },
  items: { type: Array, required: true },
})
const emit = defineEmits(['save'])
const form = reactive({ id: null, label: '', amount: '', transfer: false })
const house = ref(null)

watch(open, (isOpen) => {
  if (!isOpen) return
  const e = props.expense ?? {}
  Object.assign(form, { id: e.id ?? null, label: e.label ?? '', amount: String(e.amount ?? ''), transfer: !!e.transfer })
  house.value = null
})

const transferLabel = (row) => `โอนแล้ว: ${row.name}`

// บ้านที่จดเลขแล้ว และยังไม่ถูกหักว่าโอน
const houseOptions = computed(() =>
  props.rows
    .filter((r) => r.done && r.total > 0 && !props.items.some((i) => i.label === transferLabel(r)))
    .map((r) => ({ label: `${r.name} (${baht(r.total)} บาท)`, value: r })),
)

function pickHouse ({ value }) {
  form.label = transferLabel(value)
  form.amount = String(value.total)
}

const amount = computed(() => {
  const clean = form.amount.replace(/,/g, '').trim()
  return /^\d+(\.\d{1,2})?$/.test(clean) && Number(clean) > 0 ? Number(clean) : null
})
const valid = computed(() => !!form.label.trim() && amount.value !== null)

function submit () {
  if (valid.value) emit('save', { id: form.id, label: form.label.trim(), amount: amount.value })
}
</script>
