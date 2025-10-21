import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadAMap, hasAmapKey, __setAMapForTests, __resetForTests } from './amapLoader'

// Helper to set Vite-like env var
function setKey(key?: string) {
  // @ts-ignore
  import.meta.env.VITE_AMAP_KEY = key
}

describe('amapLoader', () => {
  beforeEach(() => {
    // Clean up
    delete (window as any).AMap
    // Remove any existing script element inserted by previous tests
    document.querySelectorAll('script[data-amap-loader="true"]').forEach((s) => s.remove())
    setKey(undefined)
    __resetForTests()
  })

  it('hasAmapKey reflects presence of VITE_AMAP_KEY', () => {
    setKey(undefined)
    expect(hasAmapKey()).toBe(false)
    setKey('abc')
    expect(hasAmapKey()).toBe(true)
  })

  it('rejects when key is missing', async () => {
    setKey(undefined)
    await expect(loadAMap()).rejects.toThrow('Missing VITE_AMAP_KEY')
  })

  it('loads the script only once and resolves the same instance', async () => {
    setKey('test-key')

    const appendSpy = vi.spyOn(document.head, 'appendChild')

    appendSpy.mockImplementation((el: any) => {
      // Make the AMap global available before onload fires
      __setAMapForTests({ Map: class {} })
      // Simulate async load
      setTimeout(() => el.onload && el.onload(new Event('load')))
      return el
    })

    const p1 = loadAMap()
    const p2 = loadAMap()

    const [a1, a2] = await Promise.all([p1, p2])
    expect(a1).toBe(a2)
    expect(appendSpy).toHaveBeenCalledTimes(1)

    appendSpy.mockRestore()
  })

  it('script src contains the provided key', async () => {
    setKey('visible-key')

    const appendSpy = vi.spyOn(document.head, 'appendChild')

    let capturedSrc = ''
    appendSpy.mockImplementation((el: any) => {
      capturedSrc = el.src
      __setAMapForTests({ Map: class {} })
      setTimeout(() => el.onload && el.onload(new Event('load')))
      return el
    })

    await loadAMap()

    expect(capturedSrc).toContain('visible-key')
    expect(capturedSrc).toContain('v=2.0')

    appendSpy.mockRestore()
  })
})
