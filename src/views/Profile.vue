<template>
  <div>
    <h2>Profile</h2>
    <div v-if="auth.user">
      <p>Phone: {{ masked }}</p>
      <p>User ID: {{ auth.user.id }}</p>
      <button @click="logout">Logout</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { maskPhone } from '@/utils/phone';

const auth = useAuthStore();

const masked = computed(() => auth.user?.phone ? maskPhone(auth.user.phone) : '');

function logout() {
  auth.clear();
}
</script>
