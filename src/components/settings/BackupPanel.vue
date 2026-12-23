<template>
  <q-card flat bordered>
    <q-card-section class="column q-gutter-y-md">
      <div class="text-h6">สำรองข้อมูล</div>
      <div>ข้อมูลเก็บอยู่ในมือถือเครื่องนี้เท่านั้น ควรสำรองทุกเดือน (ส่งเก็บในแชต LINE ของตัวเองได้)</div>
      <div class="text-muted">สำรองล่าสุด: {{ lastBackup || 'ยังไม่เคย' }}</div>
      <q-btn unelevated no-caps color="primary" icon="download" label="สำรองข้อมูลตอนนี้" @click="backup" />
      <ImportButton color="blue-grey-7" label="กู้คืน / นำเข้าจากไฟล์" @done="$emit('restored')" />
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref } from 'vue'
import ImportButton from './ImportButton.vue'
import { exportBackup } from '../../db/backup.js'
import { getSettings } from '../../db/settings.repo.js'

defineEmits(['restored'])
const lastBackup = ref(getSettings().lastBackup)

async function backup () {
  await exportBackup()
  lastBackup.value = getSettings().lastBackup
}
</script>
