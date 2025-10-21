import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { clearToken as storageClearToken, getToken as storageGetToken, setToken as storageSetToken } from '@/utils/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(storageGetToken())

  const isAuthenticated = computed(() => !!token.value)

  function setToken(newToken: string) {
    token.value = newToken
    storageSetToken(newToken)
  }

  function clearToken() {
    token.value = null
    storageClearToken()
  }

  return {
    token,
    isAuthenticated,
    setToken,
    clearToken
  }
})
