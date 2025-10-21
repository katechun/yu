import { defineStore } from 'pinia'
import { message } from 'ant-design-vue'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('auth:token') || '',
    user: null as null | { username: string },
  }),
  actions: {
    setToken(token: string) {
      this.token = token
      localStorage.setItem('auth:token', token)
    },
    async login(payload: { username: string; password: string }) {
      // placeholder: set a fake token
      this.user = { username: payload.username }
      this.setToken('fake-token')
      message.success('Signed in')
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('auth:token')
      message.success('Signed out')
    },
  },
})
