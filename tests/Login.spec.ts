import { mount } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRouter, createWebHistory } from 'vue-router';
import { createPinia, setActivePinia, Pinia } from 'pinia';
import Login from '@/views/Login.vue';
import { useAuthStore } from '@/stores/auth';

vi.mock('@/api/authApi', () => {
  return {
    authApi: {
      sendSmsCode: vi.fn().mockResolvedValue({ success: true }),
      loginWithSms: vi.fn().mockImplementation(async (phone: string, code: string) => {
        if (code !== '123456') throw new Error('Invalid code');
        return { token: 'tkn', user: { id: 'u_'+phone, phone } };
      }),
    },
  };
});

function makeRouter() {
  return createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', name: 'home', component: { template: '<div>home</div>' } },
      { path: '/login', name: 'login', component: Login },
    ],
  });
}

describe('Login flow', () => {
  let pinia: Pinia;
  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    localStorage.clear();
  });

  it('sends code and logs in with correct code', async () => {
    const router = makeRouter();
    await router.isReady();

    const wrapper = mount(Login, {
      global: {
        plugins: [router, pinia],
      },
    });

    const phoneInput = wrapper.find('input');
    await phoneInput.setValue('+8613812345678');

    const sendBtn = wrapper.findComponent({ name: 'SendCodeButton' });
    await sendBtn.find('button').trigger('click');

    // enter code and submit
    const inputs = wrapper.findAll('input');
    const codeInput = inputs[1];
    await codeInput.setValue('123456');

    const submitBtn = wrapper.find('button[type="submit"]');
    await submitBtn.trigger('click');

    const store = useAuthStore();
    expect(store.isAuthenticated).toBe(true);
    expect(store.user?.phone).toBe('+8613812345678');
  });
});
