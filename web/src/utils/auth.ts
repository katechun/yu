import { getItem, setItem, removeItem } from './storage'

const TOKEN_KEY = 'token'

export function getToken(): string | null {
  return getItem<string>(TOKEN_KEY)
}

export function setToken(token: string) {
  setItem(TOKEN_KEY, token)
}

export function clearToken() {
  removeItem(TOKEN_KEY)
}
