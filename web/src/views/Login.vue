<template>
  <a-form layout="vertical" :model="formState" @finish="onSubmit" class="space-y-3">
    <a-form-item :label="t('app.username')" name="username" :rules="[{ required: true }]">
      <a-input v-model:value="formState.username" />
    </a-form-item>

    <a-form-item :label="t('app.password')" name="password" :rules="[{ required: true }]">
      <a-input-password v-model:value="formState.password" />
    </a-form-item>

    <div class="flex items-center justify-between">
      <a-checkbox v-model:checked="remember">{{ t('login.remember') }}</a-checkbox>
      <a-button type="primary" html-type="submit">{{ t('login.submit') }}</a-button>
    </div>
  </a-form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { apiLogin } from '@/api'
import { message } from 'ant-design-vue'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const formState = reactive({ username: 'admin', password: '123456' })
const remember = ref(true)

async function onSubmit() {
  try {
    // Mock flow: if API_BASE_URL isn't set, just simulate a token
    if (!import.meta.env.VITE_API_BASE_URL) {
      auth.setToken('mock-token')
      message.success('登录成功 (mock)')
    } else {
      const data = await apiLogin({ ...formState })
      auth.setToken(data.token)
      message.success('登录成功')
    }

    const redirect = (route.query.redirect as string) || '/'
    router.replace(redirect)
  } catch (err: any) {
    // Errors handled by http interceptor, but we keep a fallback
    message.error(err?.message || '登录失败')
  }
}
</script>
