<template>
  <div class="toast-container">
    <div v-for="t in state.list" :key="t.id" class="toast" :class="t.type">
      {{ t.message }}
    </div>
  </div>
</template>
<script setup lang="ts">
import { useToasts } from '../utils/toast';
const state = useToasts();
</script>
