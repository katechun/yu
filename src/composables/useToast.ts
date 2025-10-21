import { ref } from 'vue';

type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' };

const toasts = ref<Toast[]>([]);
let idCounter = 1;

export function useToast() {
  function show(message: string, type: Toast['type'] = 'info', timeout = 2500) {
    const id = idCounter++;
    toasts.value.push({ id, message, type });
    if (timeout) {
      setTimeout(() => dismiss(id), timeout);
    }
  }
  function dismiss(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id);
  }
  return { toasts, show, dismiss };
}
