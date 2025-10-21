import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '@/stores/auth';

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
  });

  it('persists token and user and clears on logout', () => {
    const store = useAuthStore();
    store.init();
    expect(store.isAuthenticated).toBe(false);

    const user = { id: 'u1', phone: '+8613812345678' };
    store.setAuth('token123', user);

    expect(store.isAuthenticated).toBe(true);
    expect(store.user?.id).toBe('u1');

    const raw = localStorage.getItem('auth_state_v1');
    expect(raw).toBeTruthy();

    const store2 = useAuthStore();
    store2.init();
    expect(store2.isAuthenticated).toBe(true);

    store.clear();
    expect(store.isAuthenticated).toBe(false);
    expect(localStorage.getItem('auth_state_v1')).toBeNull();
  });
});
