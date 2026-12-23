<template>
  <q-item clickable :to="`/read/${row.id}`" class="q-py-md">
    <q-item-section avatar>
      <q-icon
        size="34px" :name="row.done ? 'check_circle' : 'radio_button_unchecked'"
        :color="row.done ? (row.units < 0 ? 'negative' : 'positive') : 'grey-6'"
      />
    </q-item-section>
    <q-item-section>
      <q-item-label class="text-weight-bold">{{ row.name }}</q-item-label>
      <q-item-label class="text-muted">
        <template v-if="row.done">{{ row.prev }} → {{ row.curr }} ({{ row.units }} หน่วย)</template>
        <template v-else>เลขเดือนก่อน {{ row.prev }}</template>
      </q-item-label>
      <q-item-label v-if="row.exempt" class="text-primary">{{ exemptLabel(row.exempt) }}</q-item-label>
    </q-item-section>
    <q-item-section side>
      <div v-if="row.done" class="text-h6 text-weight-bold num text-dark">{{ baht(row.total) }} ฿</div>
      <q-icon v-else name="chevron_right" size="30px" />
    </q-item-section>
  </q-item>
</template>

<script setup>
import { baht, exemptLabel } from '../../utils/calc.js'
defineProps({ row: { type: Object, required: true } })
</script>
