<template>
  <div class="app">
    <header class="header">
      <h1>Demo</h1>
      <nav>
        <router-link to="/">Home</router-link>
        |
        <router-link to="/profile">Profile</router-link>
        |
        <router-link to="/catch/new">New Catch</router-link>
        |
        <router-link to="/login">Login</router-link>
      </nav>
    </header>
    <main>
      <router-view />
    </main>
    <Toasts />
  </div>
</template>

<script setup lang="ts">
import Toasts from '@/components/Toasts.vue';
</script>

<style scoped>
.header { display: flex; align-items: center; gap: 16px; }
.header nav a { margin-right: 8px; }
main { padding: 16px; }
</style>
