import type { Catch, CatchInput, UserProfile } from './types'

const API_BASE = import.meta.env.VITE_API_BASE || ''

export type ProgressCallback = (percent: number) => void

async function http(path: string, init?: RequestInit) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    credentials: 'include',
    ...init,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}: ${text}`)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}

export const api = {
  async getProfile(): Promise<UserProfile> {
    return http('/api/user/profile')
  },
  async updateProfile(patch: Partial<UserProfile>): Promise<UserProfile> {
    return http('/api/user/profile', { method: 'PATCH', body: JSON.stringify(patch) })
  },
  async listCatches(): Promise<Catch[]> {
    return http('/api/catches')
  },
  async createCatch(input: CatchInput): Promise<Catch> {
    return http('/api/catches', { method: 'POST', body: JSON.stringify(input) })
  },
  async updateCatch(id: string, patch: Partial<CatchInput>): Promise<Catch> {
    return http(`/api/catches/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
  },
  async deleteCatch(id: string): Promise<{ ok: true }> {
    return http(`/api/catches/${id}`, { method: 'DELETE' })
  },
  async uploadToStorage(file: File, onProgress?: ProgressCallback): Promise<{ url: string }> {
    const form = new FormData()
    form.append('file', file)

    // Use XMLHttpRequest for progress
    const xhr = new XMLHttpRequest()
    const url = API_BASE + '/api/storage/upload'
    const promise = new Promise<{ url: string }>((resolve, reject) => {
      xhr.open('POST', url)
      xhr.responseType = 'json'
      xhr.withCredentials = true
      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return
        const pct = Math.round((e.loaded / e.total) * 100)
        onProgress?.(pct)
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(xhr.response)
        } else {
          reject(new Error(`Upload failed: ${xhr.status}`))
        }
      }
      xhr.onerror = () => reject(new Error('Network error'))
      xhr.send(form)
    })

    return promise
  },
}

export type ApiClient = typeof api
