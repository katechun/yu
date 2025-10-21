import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios'
import { message } from 'ant-design-vue'
import { router } from '@/router'
import { useAuthStore } from '@/stores/auth'
import { getEnv } from '@/lib/env'

const env = getEnv()

function createClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.VITE_API_BASE_URL,
    timeout: 15000,
  })

  instance.interceptors.request.use((config) => {
    const store = useAuthStore()
    if (store.token) {
      config.headers = config.headers || {}
      config.headers['Authorization'] = `Bearer ${store.token}`
    }
    return config
  })

  instance.interceptors.response.use(
    (resp) => resp,
    async (error: AxiosError) => {
      const status = error.response?.status
      if (status === 401) {
        message.error('Unauthorized, please sign in')
        router.push('/auth')
      } else if (status === 403) {
        message.error('Forbidden')
      } else if (status && status >= 500) {
        message.error('Server error')
      } else if (error.code === 'ECONNABORTED' || !error.response) {
        message.error('Network error')
      }
      return Promise.reject(error)
    }
  )

  return instance
}

export const http = createClient()

export async function requestWithRetry<T>(fn: () => Promise<T>, retries = 3, baseDelay = 300): Promise<T> {
  try {
    return await fn()
  } catch (e) {
    if (retries <= 0) throw e
    await new Promise((r) => setTimeout(r, baseDelay * Math.pow(2, 3 - retries)))
    return requestWithRetry(fn, retries - 1, baseDelay)
  }
}

export async function get<T = any>(url: string, config?: AxiosRequestConfig) {
  return requestWithRetry(() => http.get<T>(url, config).then((r) => r.data))
}

export async function post<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
  return requestWithRetry(() => http.post<T>(url, data, config).then((r) => r.data))
}
