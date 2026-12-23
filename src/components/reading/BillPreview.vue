<template>
  <q-card flat bordered>
    <q-card-section v-if="bill" class="num">
      <div class="row justify-between"><span>ใช้น้ำ</span><span>{{ bill.units }} หน่วย</span></div>
      <div class="row justify-between">
        <span>ค่าน้ำ {{ row.exempt ? '(ยกเว้น)' : `(หน่วยละ ${baht(row.rate)})` }}</span>
        <span>{{ baht(bill.water) }} บาท</span>
      </div>
      <div class="row justify-between"><span>ค่าบำรุงรักษา</span><span>{{ baht(bill.feeCharged) }} บาท</span></div>
      <q-separator class="q-my-sm" />
      <div class="row justify-between items-baseline text-weight-bold">
        <span class="text-h6">ต้องจ่าย</span><span class="text-h4 text-primary">{{ baht(bill.total) }} บาท</span>
      </div>
    </q-card-section>
    <q-card-section v-else class="text-center text-muted">ใส่เลขมิเตอร์เพื่อดูยอดเงิน</q-card-section>
  </q-card>
</template>

<script setup>
import { baht } from '../../utils/calc.js'
defineProps({ row: { type: Object, required: true }, bill: { type: Object, default: null } })
</script>
