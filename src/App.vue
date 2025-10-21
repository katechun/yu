<template>
  <div>
    <NavBar />
    <Toasts />
    <main class="container">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import NavBar from './components/NavBar.vue';
import Toasts from './components/Toasts.vue';
</script>
