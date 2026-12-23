<template>
  <div>
    <q-input v-model="search" outlined bg-color="white" clearable placeholder="ค้นหาชื่อบ้าน">
      <template #prepend><q-icon name="search" /></template>
    </q-input>
    <q-btn-toggle
      v-model="filter" class="full-width q-my-sm bg-white" spread no-caps unelevated toggle-color="primary"
      :options="[{ label: 'ทุกบ้าน', value: 'all' }, { label: 'ยังไม่ได้จด', value: 'missing' }]"
    />
    <q-card flat bordered>
      <q-list separator>
        <HouseListItem v-for="row in filtered" :key="row.id" :row="row" />
        <q-item v-if="!filtered.length">
          <q-item-section class="text-center text-muted q-py-md">ไม่มีรายการ</q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import HouseListItem from './HouseListItem.vue'

const props = defineProps({ rows: { type: Array, required: true } })
const search = ref('')
const filter = ref('all')

const filtered = computed(() =>
  props.rows.filter(
    (r) => (filter.value === 'all' || !r.done) && r.name.includes((search.value ?? '').trim()),
  ),
)
</script>
