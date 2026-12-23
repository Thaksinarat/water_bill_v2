<template>
  <q-card flat bordered>
    <q-card-section class="text-center">
      <div class="text-h5 text-weight-bold q-mb-sm">ยินดีต้อนรับค่ะ</div>
      <div>ยังไม่มีข้อมูลในเครื่องนี้ เลือกวิธีเริ่มต้น</div>
    </q-card-section>
    <q-card-section class="column q-gutter-y-md">
      <ImportButton color="primary" label="นำเข้าไฟล์ข้อมูลเดิม" @done="$emit('done')" />
      <q-btn outline color="primary" no-caps icon="add_home" label="เริ่มใหม่ (เพิ่มบ้านเอง)" to="/houses" />
    </q-card-section>
  </q-card>
</template>

<script setup>
import ImportButton from '../settings/ImportButton.vue'
defineEmits(['done'])
</script>
