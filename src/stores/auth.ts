import { defineStore } from 'pinia';
import type { User } from '@/types/auth';

interface AuthState {
  token: string | null;
  user: User | null;
  // In-memory token copy for SSR-safety patterns later
  memoryToken: string | null;
  initialized: boolean;
}

const STORAGE_KEY = 'auth_state_v1';

function loadFromStorage(): Pick<AuthState, 'token' | 'user'> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.token === 'string') {
      return { token: parsed.token, user: parsed.user ?? null };
    }
    return null;
  } catch {
    return null;
  }
}

function saveToStorage(state: Pick<AuthState, 'token' | 'user'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: null,
    user: null,
    memoryToken: null,
    initialized: false,
  }),
  getters: {
    isAuthenticated: (s) => Boolean(s.token || s.memoryToken),
    maskedPhone: (s) => s.user?.phone ? s.user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '',
  },
  actions: {
    init() {
      if (this.initialized) return;
      const loaded = loadFromStorage();
      if (loaded) {
        this.token = loaded.token;
        this.user = loaded.user;
        this.memoryToken = loaded.token;
      }
      this.initialized = true;
    },
    setAuth(token: string, user: User) {
      this.token = token;
      this.memoryToken = token;
      this.user = user;
      saveToStorage({ token, user });
    },
    clear() {
      this.token = null;
      this.memoryToken = null;
      this.user = null;
      saveToStorage({ token: null as unknown as string, user: null as unknown as User });
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    },
  }
});
