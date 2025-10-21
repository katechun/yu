<template>
  <div class="text-center py-16">
    <a-result status="404" title="404" sub-title="Page Not Found">
      <template #extra>
        <RouterLink to="/"><a-button type="primary">{{ $t('action.backHome') }}</a-button></RouterLink>
      </template>
    </a-result>
  </div>
</template>
<script setup lang="ts"></script>
