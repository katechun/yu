<template>
  <nav>
    <div class="nav-inner container">
      <div class="links">
        <RouterLink to="/feed" class="button secondary">Feed</RouterLink>
        <RouterLink to="/catch/new" class="button secondary">New Catch</RouterLink>
        <RouterLink to="/profile" class="button secondary">Profile</RouterLink>
      </div>
      <div class="links">
        <template v-if="isAuthenticated">
          <img v-if="state.avatarUrl" :src="state.avatarUrl" alt="avatar" class="avatar" />
          <span>{{ state.nickname }}</span>
          <button class="button" @click="onLogout">Logout</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="button">Login</RouterLink>
        </template>
      </div>
    </div>
  </nav>
</template>
<script setup lang="ts">
import { useRouter, RouterLink } from 'vue-router';
import { useAuth } from '../store/auth';

const { state, isAuthenticated, logout } = useAuth();
const router = useRouter();

function onLogout() {
  logout();
  router.push('/login');
}
</script>
