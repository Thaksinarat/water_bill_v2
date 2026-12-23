<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-primary">
      <q-toolbar style="min-height: 60px">
        <q-btn v-if="route.meta.back" flat icon="arrow_back" label="กลับ" no-caps :to="route.meta.back" />
        <q-toolbar-title class="text-weight-bold">{{ route.meta.title }}</q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view v-if="ready" />
      <q-page v-else class="flex flex-center column q-pa-lg text-center">
        <template v-if="failed">
          <div class="text-h6 q-mb-md">เปิดข้อมูลไม่สำเร็จ</div>
          <div class="q-mb-md">ลองปิดแล้วเปิดใหม่ หรือเปิดด้วย Chrome / Safari</div>
          <q-btn color="primary" label="ลองอีกครั้ง" @click="load" />
        </template>
        <q-spinner v-else color="primary" size="64px" />
      </q-page>
    </q-page-container>

    <q-footer class="bg-white text-grey-8" bordered>
      <q-tabs no-caps active-color="primary" indicator-color="primary" align="justify">
        <q-route-tab to="/" exact icon="edit_note" label="จดเลข" />
        <q-route-tab to="/report" icon="summarize" label="รายงาน" />
        <q-route-tab to="/houses" icon="home" label="บ้าน" />
        <q-route-tab to="/settings" icon="settings" label="ตั้งค่า" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { setCssVar } from 'quasar'
import { initDatabase } from '../db/database.js'

setCssVar('primary', '#0b5c8a')

const route = useRoute()
const ready = ref(false)
const failed = ref(false)

async function load () {
  failed.value = false
  try {
    await initDatabase()
    ready.value = true
  } catch (error) {
    console.error(error)
    failed.value = true
  }
}
onMounted(load)
</script>
