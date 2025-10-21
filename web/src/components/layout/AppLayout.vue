<template>
  <a-layout class="min-h-screen">
    <a-layout-sider collapsible v-model:collapsed="collapsed" class="!bg-white">
      <div class="h-14 flex items-center justify-center text-xl font-semibold">Logo</div>
      <Sidebar />
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="!bg-white shadow-sm px-4 flex items-center">
        <Navbar />
      </a-layout-header>
      <a-layout-content>
        <div class="container-app py-6">
          <RouterView />
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Navbar from './Navbar.vue'
import Sidebar from './Sidebar.vue'

const collapsed = ref(false)
</script>
