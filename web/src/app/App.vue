<template>
  <a-layout class="min-h-screen">
    <a-layout-header class="flex items-center justify-between bg-white dark:bg-neutral-900">
      <RouterLink to="/" class="flex items-center gap-2 font-semibold">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 12c4 0 4-8 8-8s4 8 8 8-4 8-8 8-4-8-8-8z"/>
        </svg>
        <span>{{ appName }}</span>
      </RouterLink>
      <nav class="flex items-center gap-4">
        <RouterLink to="/" class="hover:text-brand">{{ $t('nav.home') }}</RouterLink>
        <RouterLink to="/voyages" class="hover:text-brand">{{ $t('nav.voyages') }}</RouterLink>
        <RouterLink to="/profile" class="hover:text-brand">{{ $t('nav.profile') }}</RouterLink>
        <RouterLink to="/auth" class="hover:text-brand">{{ $t('nav.auth') }}</RouterLink>
      </nav>
      <div class="flex items-center gap-3">
        <a-switch :checked="isDark" @change="toggleDark" :checked-children="$t('action.darkOn')" :un-checked-children="$t('action.darkOff')" />
        <a-dropdown>
          <a class="ant-dropdown-link" @click.prevent>
            {{ currentLocaleLabel }}
          </a>
          <template #overlay>
            <a-menu @click="onLocaleChange">
              <a-menu-item key="zh-CN">简体中文</a-menu-item>
              <a-menu-item key="en-US">English</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-layout-header>

    <a-layout-content class="bg-neutral-50 dark:bg-neutral-950">
      <div class="container py-6">
        <RouterView v-slot="{ Component, route }">
          <ErrorBoundary>
            <Suspense>
              <component :is="Component" :key="route.fullPath" />
              <template #fallback>
                <BaseSkeleton />
              </template>
            </Suspense>
          </ErrorBoundary>
        </RouterView>
      </div>
    </a-layout-content>

    <a-layout-footer class="text-center text-neutral-500 dark:text-neutral-400">
      © {{ new Date().getFullYear() }} {{ appName }}
    </a-layout-footer>
  </a-layout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import ErrorBoundary from '@/components/ErrorBoundary.vue'
import BaseSkeleton from '@/components/BaseSkeleton.vue'
import { useI18n } from 'vue-i18n'

const appName = typeof __APP_NAME__ !== 'undefined' ? __APP_NAME__ : 'SeaVoyager'

const isDark = ref(false)
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches

onMounted(() => {
  const saved = localStorage.getItem('theme:dark')
  isDark.value = saved ? saved === 'true' : prefersDark
  applyTheme()
})

function applyTheme() {
  const root = document.documentElement
  if (isDark.value) root.classList.add('dark')
  else root.classList.remove('dark')
}

function toggleDark(checked: boolean) {
  isDark.value = checked
  localStorage.setItem('theme:dark', String(checked))
  applyTheme()
}

const { locale } = useI18n()
const currentLocaleLabel = computed(() => (locale.value === 'zh-CN' ? '简体中文' : 'English'))

function onLocaleChange({ key }: { key: string }) {
  locale.value = key
}
</script>

<style scoped>
.ant-dropdown-link {
  cursor: pointer;
}
</style>
