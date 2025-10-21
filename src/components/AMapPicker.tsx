import { useEffect, useRef, useState } from 'react'

export interface LocationValue {
  lat: number
  lng: number
  address?: string
}

interface Props {
  value?: LocationValue
  onChange: (v?: LocationValue) => void
}

function loadAMap(key?: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if ((window as any).AMap) return Promise.resolve()
  if (!key) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${key}`
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('AMap SDK failed to load'))
    document.head.appendChild(script)
  })
}

export default function AMapPicker({ value, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [hasAMap, setHasAMap] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [coords, setCoords] = useState<LocationValue | undefined>(value)

  useEffect(() => {
    let disposed = false
    loadAMap(import.meta.env.VITE_AMAP_KEY)
      .then(() => {
        if (disposed) return
        setHasAMap(Boolean((window as any).AMap))
      })
      .catch((e) => {
        setError(e.message)
      })
    return () => {
      disposed = true
    }
  }, [])

  useEffect(() => {
    if (!hasAMap || !containerRef.current) return
    try {
      const AMap = (window as any).AMap
      const map = new AMap.Map(containerRef.current, {
        zoom: 11,
        center: value ? [value.lng, value.lat] : undefined,
      })
      let marker: any
      const placeMarker = (lng: number, lat: number) => {
        if (marker) marker.setMap(null)
        marker = new AMap.Marker({ position: [lng, lat] })
        map.add(marker)
      }
      if (value) placeMarker(value.lng, value.lat)
      map.on('click', (e: any) => {
        const { lnglat } = e
        placeMarker(lnglat.lng, lnglat.lat)
        const v: LocationValue = { lng: lnglat.lng, lat: lnglat.lat }
        setCoords(v)
        onChange(v)
      })
    } catch (e: any) {
      setError(e.message)
    }
  }, [hasAMap])

  return (
    <div className="card">
      <label className="label">Location</label>
      {hasAMap ? (
        <div>
          <div ref={containerRef} style={{ width: '100%', height: 220, borderRadius: 8, overflow: 'hidden', border: '1px solid #1a3a57' }} />
          <div className="helper">Click on the map to set the location</div>
        </div>
      ) : (
        <div>
          <div className="helper">Map unavailable. Enter coordinates manually.</div>
          <div className="row" style={{ marginTop: 8 }}>
            <input className="input" type="number" step="0.000001" placeholder="Latitude" value={coords?.lat ?? ''} onChange={(e) => { const lat = Number(e.target.value); const next = { lat, lng: coords?.lng ?? 0, address: coords?.address }; setCoords(next); onChange(next) }} />
            <input className="input" type="number" step="0.000001" placeholder="Longitude" value={coords?.lng ?? ''} onChange={(e) => { const lng = Number(e.target.value); const next = { lat: coords?.lat ?? 0, lng, address: coords?.address }; setCoords(next); onChange(next) }} />
          </div>
        </div>
      )}
      {error && <div className="error" role="alert">{error}</div>}
    </div>
  )
}
