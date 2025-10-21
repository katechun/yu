<template>
  <a-menu mode="inline" :selectedKeys="[activeKey]" @click="onClick">
    <a-menu-item key="/">
      <template #icon>
        <span class="i-ant-design-home-outlined" />
      </template>
      {{ t('nav.home') }}
    </a-menu-item>
  </a-menu>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const activeKey = computed(() => route.path)

function onClick({ key }: { key: string }) {
  router.push(key)
}
</script>

<style scoped>
/* placeholder for custom icons if needed */
</style>
