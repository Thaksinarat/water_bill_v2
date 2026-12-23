<template>
  <q-card flat bordered>
    <q-form @submit="save">
      <q-card-section class="column q-gutter-y-md">
        <div class="text-h6">ราคาและชื่อประปา</div>
        <q-input v-model="form.villageName" outlined label="ชื่อประปาหมู่บ้าน" :rules="[(v) => !!v?.trim() || 'กรุณาใส่ชื่อ']" hide-bottom-space />
        <q-input v-model.number="form.rate" outlined type="number" min="0" step="any" label="ค่าน้ำ หน่วยละ (บาท)" :rules="[valid]" hide-bottom-space />
        <q-input v-model.number="form.fee" outlined type="number" min="0" step="any" label="ค่าบำรุงรักษา (บาท)" :rules="[valid]" hide-bottom-space />
        <div class="text-muted">ราคาใหม่ใช้กับรายการที่จดหลังจากนี้ ยอดที่บันทึกแล้วไม่เปลี่ยน</div>
        <q-btn type="submit" unelevated no-caps color="primary" label="บันทึกการตั้งค่า" />
      </q-card-section>
    </q-form>
  </q-card>
</template>

<script setup>
import { reactive } from 'vue'
import { useQuasar } from 'quasar'
import { getSettings, saveSettings } from '../../db/settings.repo.js'

const $q = useQuasar()
const form = reactive(getSettings())
const valid = (v) => (typeof v === 'number' && v >= 0) || 'กรุณาใส่ตัวเลข'

async function save () {
  await saveSettings(form)
  $q.notify({ type: 'positive', message: 'บันทึกแล้ว' })
}
</script>
