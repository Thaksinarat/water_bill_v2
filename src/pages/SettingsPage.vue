<template>
  <q-page class="page-narrow column no-wrap q-gutter-y-md">
    <RateSettings :key="version" />
    <BackupPanel @restored="version++" />
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import RateSettings from '../components/settings/RateSettings.vue'
import BackupPanel from '../components/settings/BackupPanel.vue'

const version = ref(0)
</script>
