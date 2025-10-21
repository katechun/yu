<template>
  <a-config-provider :locale="antdLocale" :theme="{ token: { colorPrimary: '#1677ff' } }">
    <RouterView />
  </a-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import enUS from 'ant-design-vue/es/locale/en_US'

const { locale } = useI18n()

const antdLocale = computed(() => (locale.value.startsWith('zh') ? zhCN : enUS))
</script>
