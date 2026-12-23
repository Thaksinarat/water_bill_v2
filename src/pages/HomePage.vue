<template>
  <q-page class="page-narrow column no-wrap q-gutter-y-md">
    <WelcomeCard v-if="empty" @done="refresh" />
    <template v-else>
      <MonthPicker v-model="month" />
      <ProgressCard :summary="summary" />
      <HouseList :rows="rows" />
    </template>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import WelcomeCard from '../components/common/WelcomeCard.vue'
import MonthPicker from '../components/common/MonthPicker.vue'
import ProgressCard from '../components/reading/ProgressCard.vue'
import HouseList from '../components/reading/HouseList.vue'
import { useMonth } from '../composables/useMonth.js'
import { countHouses } from '../db/houses.repo.js'
import { listMonthRows } from '../db/readings.repo.js'
import { summarize } from '../utils/calc.js'

const version = ref(0)
const month = useMonth()

const empty = computed(() => (version.value, !countHouses()))
const rows = computed(() => (version.value, listMonthRows(month.value)))
const summary = computed(() => summarize(rows.value, null))

function refresh () {
  useMonth() // เลือกเดือนใหม่หลังนำเข้าข้อมูล
  version.value++
}
</script>
