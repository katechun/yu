import React from 'react'
import { hasAmapKey, loadAMap } from './amapLoader'

export type MapMarker = {
  id?: string
  position: [number, number]
  label?: string
}

export type MapRoute = {
  path: [number, number][]
}

export type MapProps = {
  center?: [number, number]
  markers?: MapMarker[]
  route?: MapRoute | null
  showCurrentLocation?: boolean
  onLocationPick?: (lnglat: [number, number]) => void
  height?: number | string
  width?: number | string
  fallback?: React.ReactNode
}

export default function Map({
  center = [116.397428, 39.90923],
  markers = [],
  route = null,
  showCurrentLocation = false,
  onLocationPick,
  height = 300,
  width = '100%',
  fallback
}: MapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const mapRef = React.useRef<any>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loaded, setLoaded] = React.useState(false)

  // Fallback if key missing
  if (!hasAmapKey()) {
    return (
      <div
        role="alert"
        style={{ height, width, display: 'grid', placeItems: 'center', border: '1px solid #ddd', color: '#555' }}
      >
        {fallback ?? 'Map unavailable: missing VITE_AMAP_KEY'}
      </div>
    )
  }

  React.useEffect(() => {
    let cancelled = false

    loadAMap()
      .then((AMap) => {
        if (cancelled) return
        if (!containerRef.current) return

        mapRef.current = new AMap.Map(containerRef.current, {
          zoom: 10,
          center
        })

        // Add click handler for location picking
        if (onLocationPick) {
          mapRef.current.on('click', (ev: any) => {
            let lnglat: [number, number]
            if (ev && ev.lnglat && Array.isArray(ev.lnglat)) {
              lnglat = ev.lnglat
            } else if (ev && ev.lnglat && typeof ev.lnglat.getLng === 'function' && typeof ev.lnglat.getLat === 'function') {
              lnglat = [ev.lnglat.getLng(), ev.lnglat.getLat()]
            } else {
              lnglat = center
            }
            onLocationPick(lnglat)
          })
        }

        // Add markers
        if (markers.length) {
          const ms = markers.map((m) => new AMap.Marker({ position: m.position, label: m.label }))
          if (typeof mapRef.current.add === 'function') {
            mapRef.current.add(ms)
          } else {
            ms.forEach((mk: any) => mk.setMap(mapRef.current))
          }
        }

        // Current location marker
        if (showCurrentLocation && typeof navigator !== 'undefined' && navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              if (!mapRef.current) return
              const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude]
              const mk = new AMap.Marker({ position: coords, label: 'You' })
              if (typeof mapRef.current.add === 'function') {
                mapRef.current.add([mk])
              } else {
                mk.setMap(mapRef.current)
              }
            },
            () => {}
          )
        }

        setLoaded(true)
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message ?? 'Failed to load map')
      })

    return () => {
      cancelled = true
      // naive cleanup
      mapRef.current = null
    }
  }, [])

  return (
    <div style={{ position: 'relative', height, width }}>
      <div ref={containerRef} style={{ height: '100%', width: '100%' }} data-testid="amap-container" />
      {route && route.path && route.path.length > 1 && (
        <div
          data-testid="route-placeholder"
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            padding: '4px 8px',
            borderRadius: 4,
            fontSize: 12
          }}
        >
          Route overlay not implemented yet
        </div>
      )}
      {error && (
        <div role="alert" style={{ position: 'absolute', top: 8, right: 8, background: '#fee', color: '#900', padding: '2px 6px', borderRadius: 4 }}>
          {error}
        </div>
      )}
      {!loaded && (
        <div data-testid="loading" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#777' }}>
          Loading map…
        </div>
      )}
    </div>
  )
}
