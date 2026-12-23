<template>
  <q-expansion-item class="bg-white rounded-borders" icon="table_rows" label="ดูรายละเอียดทุกบ้าน">
    <q-markup-table flat dense class="num">
      <thead>
        <tr><th class="text-left">ชื่อ</th><th>หน่วย</th><th>ค่าน้ำ</th><th>รวม</th></tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.id">
          <td class="text-left">{{ r.name }}</td>
          <td class="text-right">{{ r.done ? r.units : '-' }}</td>
          <td class="text-right">{{ !r.done ? '-' : r.exempt ? 'ยกเว้น' : baht(r.water) }}</td>
          <td class="text-right text-weight-bold">{{ r.done ? baht(r.total) : '-' }}</td>
        </tr>
      </tbody>
    </q-markup-table>
  </q-expansion-item>
</template>

<script setup>
import { baht } from '../../utils/calc.js'
defineProps({ rows: { type: Array, required: true } })
</script>
