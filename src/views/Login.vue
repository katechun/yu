<template>
  <div class="container" style="max-width: 420px;">
    <div class="card">
      <h2 class="section-title">Login</h2>
      <form @submit.prevent="onSubmit" novalidate>
        <div class="field">
          <label class="label" for="email">Email</label>
          <input id="email" v-model="email" type="email" class="input" required />
        </div>
        <div class="field">
          <label class="label" for="password">Password</label>
          <input id="password" v-model="password" type="password" class="input" required />
        </div>
        <button class="button" type="submit">Sign in</button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../store/auth';
import { showToast } from '../utils/toast';

const { login } = useAuth();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');

function onSubmit() {
  const ok = login(email.value, password.value);
  if (ok) {
    showToast('Signed in successfully', 'success');
    const redirect = (route.query.redirect as string) || '/feed';
    router.replace(redirect);
  }
}
</script>
