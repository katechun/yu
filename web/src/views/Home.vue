<template>
  <div class="space-y-4">
    <a-typography-title :level="3">{{ t('nav.home') }}</a-typography-title>
    <a-alert type="success" show-icon message="Vue 3 + Vite + TypeScript + Ant Design Vue + TailwindCSS" />
    <div class="text-gray-600">{{ t('app.welcome') }}</div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>
