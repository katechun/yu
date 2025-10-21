declare global {
  interface Window {
    AMap?: any
  }
}

let loadPromise: Promise<any> | null = null

export function hasAmapKey(): boolean {
  // Vite-style env var
  // @ts-ignore - import meta provided by Vite / vitest types
  return !!import.meta.env?.VITE_AMAP_KEY
}

function buildSrc(): string {
  // @ts-ignore
  const key = import.meta.env?.VITE_AMAP_KEY
  const base = 'https://webapi.amap.com/maps'
  const params = new URLSearchParams({ v: '2.0', key })
  return `${base}?${params.toString()}`
}

export function loadAMap(): Promise<any> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'))
  }

  if (!hasAmapKey()) {
    return Promise.reject(new Error('Missing VITE_AMAP_KEY'))
  }

  if (window.AMap) {
    return Promise.resolve(window.AMap)
  }

  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-amap-loader="true"]') as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener('load', () => resolve((window as any).AMap))
      existing.addEventListener('error', () => reject(new Error('Failed to load AMap SDK')))
      return
    }

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = buildSrc()
    script.async = true
    script.dataset.amapLoader = 'true'

    script.onload = () => {
      if ((window as any).AMap) resolve((window as any).AMap)
      else reject(new Error('AMap SDK loaded without AMap global'))
    }
    script.onerror = () => reject(new Error('Failed to load AMap SDK'))

    document.head.appendChild(script)
  })

  return loadPromise
}

// Testing utilities only – not used by app code.
export function __setAMapForTests(mock: any) {
  ;(window as any).AMap = mock
}
export function __resetForTests() {
  loadPromise = null
}
