<template>
  <q-card flat bordered class="row items-center no-wrap q-pa-xs">
    <q-btn flat icon="chevron_left" size="lg" aria-label="เดือนก่อนหน้า" @click="month = shiftMonth(month, -1)" />
    <div class="col text-center">
      <div class="text-muted" style="font-size: 0.85rem">ประจำเดือน</div>
      <div class="text-h6 text-weight-bold">{{ monthLabel(month) }}</div>
    </div>
    <q-btn
      flat icon="chevron_right" size="lg" aria-label="เดือนถัดไป"
      :disable="month >= currentMonthKey()" @click="month = shiftMonth(month, 1)"
    />
  </q-card>
</template>

<script setup>
import { monthLabel, shiftMonth, currentMonthKey } from '../../utils/thaiDate.js'

const month = defineModel({ type: String, required: true })
</script>
