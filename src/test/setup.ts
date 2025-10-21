import '@testing-library/jest-dom'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// Cleanup DOM after each test
afterEach(() => {
  cleanup()
})

// Basic fetch mock - tests should mock specific endpoints as needed
if (!('fetch' in globalThis)) {
  ;(globalThis as any).fetch = vi.fn()
}
