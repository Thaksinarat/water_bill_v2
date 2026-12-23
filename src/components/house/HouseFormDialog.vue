<template>
  <q-dialog v-model="open" position="bottom">
    <q-card style="width: 100%; max-width: 640px">
      <q-form @submit="$emit('save', { ...form })">
        <q-card-section class="column q-gutter-y-sm">
          <div class="text-h6">{{ form.id ? 'แก้ไขบ้าน' : 'เพิ่มบ้านใหม่' }}</div>
          <q-input
            v-model="form.name" outlined label="ชื่อผู้ใช้น้ำ"
            lazy-rules :rules="[(v) => !!v?.trim() || 'กรุณาใส่ชื่อ']"
          />
          <q-input v-model.number="form.start_reading" outlined type="number" min="0" label="เลขมิเตอร์เริ่มต้น" v-if="!form.id" />
          <q-input v-model.number="form.sort_order" outlined type="number" label="ลำดับในรายการ" />
          <q-toggle v-model="form.exempt" size="lg" label="ยกเว้นค่าน้ำ (เก็บแค่ค่าบำรุง)" />
          <q-toggle v-if="form.id" v-model="form.active" size="lg" label="ยังใช้น้ำอยู่" />
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="ยกเลิก" v-close-popup />
          <q-btn unelevated no-caps color="primary" label="บันทึก" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { reactive, watch } from 'vue'

const open = defineModel({ type: Boolean, required: true })
const props = defineProps({ house: { type: Object, default: null } })
defineEmits(['save'])
const form = reactive({})

watch(open, (isOpen) => {
  if (!isOpen) return
  Object.assign(form, props.house, {
    exempt: !!props.house?.exempt,
    active: !!(props.house?.active ?? 1),
  })
})
</script>
