<template>
  <q-card flat bordered>
    <q-card-section>
      <div class="text-weight-bold text-h6">ค่าใช้จ่ายเดือนนี้</div>
      <div class="text-muted">กดปุ่มเพื่อเพิ่มรายการ</div>
      <div class="row q-col-gutter-sm q-mt-xs">
        <div v-for="p in PRESETS" :key="p.label" class="col-6">
          <q-btn outline no-caps color="primary" class="full-width full-height" :label="p.label" @click="add(p)" />
        </div>
      </div>
    </q-card-section>

    <q-list v-if="items.length" separator class="q-pb-sm">
      <q-separator />
      <q-item v-for="item in items" :key="item.id" clickable class="q-py-md" @click="edit(item)">
        <q-item-section>
          <q-item-label class="text-weight-bold">{{ item.label }}</q-item-label>
          <q-item-label class="text-primary">แตะเพื่อแก้ไข</q-item-label>
        </q-item-section>
        <q-item-section side class="text-h6 text-dark num">{{ baht(item.amount) }} ฿</q-item-section>
        <q-item-section side>
          <q-btn flat round size="md" color="negative" icon="delete" :aria-label="`ลบ ${item.label}`" @click.stop="remove(item)" />
        </q-item-section>
      </q-item>
    </q-list>

    <ExpenseFormDialog
      v-model="dialog" :expense="selected" :rows="rows" :items="items" @save="save"
    />
  </q-card>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import ExpenseFormDialog from './ExpenseFormDialog.vue'
import { lastAmount } from '../../db/expenses.repo.js'
import { baht } from '../../utils/calc.js'

// แก้ปุ่มรายการด่วนได้ที่นี่
const PRESETS = [
  { label: 'ค่าบริการ' },
  { label: 'โอนเข้าบัญชีแล้ว', transfer: true },
  { label: 'ค่าซ่อมท่อ' },
  { label: 'ค่าอุปกรณ์' },
  { label: 'ค่าไฟ' },
  { label: 'อื่น ๆ', custom: true },
]

defineProps({ items: { type: Array, required: true }, rows: { type: Array, required: true } })
const emit = defineEmits(['save', 'delete'])
const $q = useQuasar()
const dialog = ref(false)
const selected = ref(null)

function add (preset) {
  selected.value = {
    label: preset.custom || preset.transfer ? '' : preset.label,
    // ค่าบริการมักเท่าเดิม จึงเติมยอดครั้งก่อนให้
    amount: preset.label === 'ค่าบริการ' ? lastAmount(preset.label) : null,
    transfer: !!preset.transfer,
  }
  dialog.value = true
}

function edit (item) {
  selected.value = { ...item }
  dialog.value = true
}

function save (expense) {
  dialog.value = false
  emit('save', expense)
}

function remove (item) {
  $q.dialog({
    title: 'ลบรายการนี้?',
    message: `${item.label} ${baht(item.amount)} บาท`,
    ok: { label: 'ลบ', color: 'negative', noCaps: true, flat: true },
    cancel: { label: 'ยกเลิก', noCaps: true, unelevated: true },
  }).onOk(() => emit('delete', item.id))
}
</script>
