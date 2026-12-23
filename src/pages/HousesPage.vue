<template>
  <q-page class="page-narrow column no-wrap q-gutter-y-md">
    <q-btn unelevated color="primary" size="lg" no-caps icon="add_home" label="เพิ่มบ้านใหม่" @click="edit(null)" />
    <q-card flat bordered>
      <q-list separator>
        <q-item v-for="h in houses" :key="h.id" clickable class="q-py-md" @click="edit(h)">
          <q-item-section avatar class="num text-muted">{{ h.sort_order }}</q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-bold" :class="{ 'text-grey-6': !h.active }">{{ h.name }}</q-item-label>
            <q-item-label v-if="h.exempt" class="text-primary">{{ exemptLabel(h.exempt) }}</q-item-label>
            <q-item-label v-if="!h.active" class="text-grey-7">เลิกใช้น้ำแล้ว</q-item-label>
          </q-item-section>
          <q-item-section side><q-icon name="edit" size="28px" /></q-item-section>
        </q-item>
        <q-item v-if="!houses.length">
          <q-item-section class="text-center text-muted q-py-md">ยังไม่มีบ้าน</q-item-section>
        </q-item>
      </q-list>
    </q-card>
    <HouseFormDialog v-model="dialog" :house="selected" @save="save" />
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import HouseFormDialog from '../components/house/HouseFormDialog.vue'
import { listHouses, nextSortOrder, saveHouse } from '../db/houses.repo.js'
import { exemptLabel } from '../utils/calc.js'

const $q = useQuasar()
const houses = ref(listHouses())
const dialog = ref(false)
const selected = ref(null)

function edit (house) {
  selected.value = house ?? { name: '', sort_order: nextSortOrder(), start_reading: 0 }
  dialog.value = true
}

async function save (house) {
  await saveHouse(house)
  houses.value = listHouses()
  dialog.value = false
  $q.notify({ type: 'positive', message: 'บันทึกแล้ว' })
}
</script>
