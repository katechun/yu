<template>
  <div class="login">
    <h2>Login</h2>
    <form @submit.prevent="submitLogin">
      <label>
        Phone
        <input v-model.trim="phone" placeholder="e.g. +8613812345678" />
      </label>
      <div class="row">
        <label>
          Code
          <input v-model.trim="code" maxlength="6" />
        </label>
        <SendCodeButton :disabled="!canSend" ref="sendRef" @send="sendCode" />
      </div>
      <div class="hint">We will send a verification code via SMS. By continuing, you agree to our <a href="#" target="_blank">Terms</a> and <a href="#" target="_blank">Privacy Policy</a>.</div>
      <div v-if="error" class="error">{{ error }}</div>
      <button type="submit" :disabled="!canLogin">Login</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import SendCodeButton from '@/components/SendCodeButton.vue';
import { isValidPhone, normalizePhone } from '@/utils/phone';
import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/stores/auth';
import { useToast } from '@/composables/useToast';
import { useRoute, useRouter } from 'vue-router';

const phone = ref('');
const code = ref('');
const error = ref('');
const sendRef = ref<InstanceType<typeof SendCodeButton> | null>(null);

const canSend = computed(() => isValidPhone(normalizePhone(phone.value)));
const canLogin = computed(() => canSend.value && code.value.length >= 4);

const { show } = useToast();
const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

onMounted(() => auth.init());

async function sendCode() {
  error.value = '';
  try {
    const p = normalizePhone(phone.value);
    if (!isValidPhone(p)) {
      error.value = 'Please enter a valid phone number including country code';
      return;
    }
    await authApi.sendSmsCode(p);
    sendRef.value?.onSent();
    show(`Code sent to ${p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}`,'success');
  } catch (e: any) {
    error.value = e?.message || 'Failed to send code';
  }
}

async function submitLogin() {
  error.value = '';
  try {
    const p = normalizePhone(phone.value);
    const resp = await authApi.loginWithSms(p, code.value);
    auth.setAuth(resp.token, resp.user);
    show('Login successful','success');
    const redirect = typeof route.query.redirect === 'string' ? decodeURIComponent(route.query.redirect) : '/';
    router.replace(redirect || '/');
  } catch (e: any) {
    error.value = e?.message || 'Login failed';
  }
}
</script>

<style scoped>
.login { max-width: 420px; }
.row { display: flex; align-items: end; gap: 8px; }
label { display: flex; flex-direction: column; margin-bottom: 12px; }
input { padding: 6px 8px; }
button { padding: 8px 12px; }
.error { color: #b00020; margin: 8px 0; }
.hint { font-size: 12px; color: #666; margin-bottom: 8px; }
</style>
