import axios, { type AxiosError, type AxiosInstance } from 'axios'
import router from '@/router'
import { getToken, clearToken } from '@/utils/auth'
import { message } from 'ant-design-vue'

const baseURL = import.meta.env.VITE_API_BASE_URL || ''

const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 15000
})

http.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers = config.headers || {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  res => res,
  async (error: AxiosError<any>) => {
    const status = error.response?.status
    const data: any = error.response?.data

    if (status === 401) {
      clearToken()
      message.error((data && (data.message || data.error)) || '登录已过期，请重新登录')
      const redirect = router.currentRoute.value.fullPath
      router.replace({ name: 'Login', query: { redirect } }).catch(() => {})
    } else if (status === 403) {
      message.error((data && (data.message || data.error)) || '无权限访问')
    } else if (status === 404) {
      message.error('接口不存在 (404)')
    } else if (status && status >= 500) {
      message.error('服务器开小差了，请稍后再试')
    } else {
      message.error(error.message || '请求异常')
    }

    return Promise.reject(error)
  }
)

export default http
