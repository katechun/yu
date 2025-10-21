import { reactive, computed } from 'vue';

interface AuthState {
  token: string;
  nickname: string;
  avatarUrl: string;
  trips: number;
  points: number;
}

const state = reactive<AuthState>({
  token: localStorage.getItem('token') || '',
  nickname: localStorage.getItem('nickname') || 'Angler',
  avatarUrl: localStorage.getItem('avatarUrl') || '',
  trips: Number(localStorage.getItem('trips') || 0),
  points: Number(localStorage.getItem('points') || 0)
});

export function useAuth() {
  const isAuthenticated = computed(() => !!state.token);

  function login(email: string, _password: string) {
    if (!email) return false;
    state.token = 'mock-token';
    localStorage.setItem('token', state.token);
    return true;
  }

  function logout() {
    state.token = '';
    localStorage.removeItem('token');
  }

  function setNickname(nickname: string) {
    state.nickname = nickname;
    localStorage.setItem('nickname', nickname);
  }

  function setAvatarUrl(url: string) {
    state.avatarUrl = url;
    localStorage.setItem('avatarUrl', url);
  }

  function setStats(trips: number, points: number) {
    state.trips = trips;
    state.points = points;
    localStorage.setItem('trips', String(trips));
    localStorage.setItem('points', String(points));
  }

  return { state, isAuthenticated, login, logout, setNickname, setAvatarUrl, setStats } as const;
}
