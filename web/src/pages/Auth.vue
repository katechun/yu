<template>
  <div class="max-w-md mx-auto space-y-6">
    <a-typography-title :level="2">{{ $t('auth.title') }}</a-typography-title>
    <a-card>
      <a-form layout="vertical" @finish="onSubmit">
        <a-form-item :label="$t('auth.username')">
          <a-input v-model:value="username" />
        </a-form-item>
        <a-form-item :label="$t('auth.password')">
          <a-input-password v-model:value="password" />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit" block>{{ $t('auth.signIn') }}</a-button>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const username = ref('')
const password = ref('')
const store = useAuthStore()

function onSubmit() {
  store.login({ username: username.value, password: password.value })
}
</script>
