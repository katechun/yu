import { describe, it, expect, beforeEach } from 'vitest'
import { setToken, getToken, clearToken } from '@/utils/auth'

describe('auth storage', () => {
  beforeEach(() => {
    clearToken()
  })

  it('sets and gets token', () => {
    setToken('abc')
    expect(getToken()).toBe('abc')
  })

  it('clears token', () => {
    setToken('abc')
    clearToken()
    expect(getToken()).toBeNull()
  })
})
