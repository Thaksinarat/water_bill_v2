<template>
  <q-card flat bordered>
    <q-card-section class="num">
      <div class="row justify-between"><span>ค่าน้ำ</span><span>{{ baht(summary.water) }} บาท</span></div>
      <div class="row justify-between"><span>ค่าบำรุงรักษา</span><span>{{ baht(summary.fees) }} บาท</span></div>
      <div class="row justify-between text-weight-bold text-h6">
        <span>ยอดรวมทั้งหมด</span><span>{{ baht(summary.total) }} บาท</span>
      </div>
      <div class="row justify-between">
        <span>หัก ค่าใช้จ่าย ({{ summary.expenses.length }} รายการ)</span>
        <span>{{ baht(summary.expenseTotal) }} บาท</span>
      </div>
      <q-separator class="q-my-sm" />
      <div class="text-center">
        <div>ยอดคงเหลือ นำฝากบัญชีประปาหมู่บ้าน</div>
        <div class="text-h3 text-weight-bold" :class="summary.balance < 0 ? 'text-negative' : 'text-positive'">
          {{ baht(summary.balance) }} บาท
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { baht } from '../../utils/calc.js'
defineProps({ summary: { type: Object, required: true } })
</script>
