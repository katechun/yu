import http from './http'

export interface LoginPayload {
  username: string
  password: string
}

export async function apiLogin(payload: LoginPayload) {
  // Example login API
  const { data } = await http.post<{ token: string }>('/auth/login', payload)
  return data
}

export async function apiGetProfile() {
  const { data } = await http.get('/me')
  return data
}
