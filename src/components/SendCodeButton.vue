<template>
  <button :disabled="disabled || countdown > 0" @click="onClick">
    <span v-if="countdown > 0">Resend in {{ countdown }}s</span>
    <span v-else>{{ label }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';

const props = defineProps<{ disabled?: boolean; seconds?: number; label?: string }>();
const emit = defineEmits<{ (e: 'send'): void }>();

const countdown = ref(0);
let timer: number | null = null;

const label = computed(() => props.label ?? 'Send Code');
const total = computed(() => props.seconds ?? 60);

function start() {
  countdown.value = total.value;
  clearTimer();
  timer = window.setInterval(() => {
    countdown.value -= 1;
    if (countdown.value <= 0) clearTimer();
  }, 1000);
}

function clearTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function onClick() {
  emit('send');
}

function onSent() {
  start();
}

onUnmounted(() => clearTimer());

// expose to parent to trigger start explicitly when send succeeded
defineExpose({ start, onSent, countdown });
</script>

<style scoped>
button[disabled] { opacity: 0.6; cursor: not-allowed; }
</style>
