<template>
  <div class="w-full flex items-center justify-between">
    <div class="text-lg font-medium">{{ t('app.title') }}</div>
    <div class="flex items-center gap-3">
      <a-button type="text" @click="onLogout">{{ t('app.logout') }}</a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

function onLogout() {
  auth.clearToken()
  router.replace({ name: 'Login' })
}
</script>
