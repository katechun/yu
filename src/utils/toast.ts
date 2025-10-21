import { reactive } from 'vue';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

const state = reactive<{ list: ToastItem[] }>({ list: [] });
let idCounter = 1;

export function showToast(message: string, type: ToastType = 'info', timeout = 2500) {
  const id = idCounter++;
  state.list.push({ id, message, type });
  setTimeout(() => {
    const idx = state.list.findIndex((t) => t.id === id);
    if (idx >= 0) state.list.splice(idx, 1);
  }, timeout);
}

export function useToasts() {
  return state;
}
