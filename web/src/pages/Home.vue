<template>
  <div class="space-y-4">
    <a-typography-title :level="2">{{ $t('home.title') }}</a-typography-title>
    <a-alert type="info" show-icon>
      <template #message>
        <span>{{ $t('home.welcome') }}</span>
      </template>
    </a-alert>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <a-card title="Ant Design + Tailwind" :bordered="false">
        <p class="text-neutral-600 dark:text-neutral-300">
          {{ $t('home.description') }}
        </p>
      </a-card>
      <a-card title="State & Router" :bordered="false">
        <p>Pinia + Vue Router</p>
      </a-card>
      <a-card title="i18n" :bordered="false">
        <p>vue-i18n (zh-CN default)</p>
      </a-card>
    </div>
  </div>
</template>
<script setup lang="ts"></script>
