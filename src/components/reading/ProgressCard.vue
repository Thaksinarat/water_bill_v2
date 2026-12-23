<template>
  <q-card flat bordered>
    <q-card-section>
      <div class="row justify-between items-baseline">
        <div>จดแล้ว <b class="text-h5">{{ summary.doneCount }}</b> / {{ summary.count }} หลัง</div>
        <div class="num">รวม <b>{{ baht(summary.total) }}</b> บาท</div>
      </div>
      <q-linear-progress
        class="q-mt-sm" rounded size="14px" color="positive"
        :value="summary.count ? summary.doneCount / summary.count : 0"
      />
    </q-card-section>
    <q-card-actions class="q-px-md q-pb-md">
      <q-btn
        v-if="summary.missing.length" class="full-width" unelevated color="primary" no-caps size="lg" icon="edit"
        :label="summary.doneCount ? 'จดต่อ' : 'เริ่มจดเลข'" :to="`/read/${summary.missing[0].id}`"
      />
      <q-btn
        v-else-if="summary.count" class="full-width" unelevated color="positive" no-caps size="lg"
        icon="check_circle" label="ครบแล้ว ดูรายงาน" to="/report"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { baht } from '../../utils/calc.js'
defineProps({ summary: { type: Object, required: true } })
</script>
