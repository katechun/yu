import { describe, it, expect, beforeEach } from 'vitest';
import router from '@/router';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '@/stores/auth';

beforeEach(async () => {
  setActivePinia(createPinia());
  localStorage.clear();
});

describe('route guards', () => {
  it('redirects unauthenticated users to login with redirect param', async () => {
    const auth = useAuthStore();
    await router.push('/');
    await router.isReady();

    await router.push('/profile');
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query.redirect).toContain('%2Fprofile');

    // authenticate and navigate back
    auth.setAuth('t', { id: 'u1', phone: '+8613812345678' });
    const redirect = decodeURIComponent(String(router.currentRoute.value.query.redirect));
    await router.replace(redirect);
    expect(router.currentRoute.value.name).toBe('profile');
  });
});
