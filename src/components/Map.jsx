import React, { useEffect, useRef, useState } from 'react'
import Loader from '@amap/amap-jsapi-loader'

/**
 * Generic AMap wrapper component.
 * Props:
 * - center: { lng, lat } initial center
 * - zoom: number initial zoom
 * - style: object container style (height/width)
 * - markers: Array<{ lng:number, lat:number, label?: string }>
 * - onClick: function({ lng, lat }, rawEvent)
 * - onMapReady: function(mapInstance)
 */
export default function Map({ center, zoom = 11, style, markers = [], onClick, onMapReady }) {
  const containerRef = useRef(null)
  const [map, setMap] = useState(null)
  const [amap, setAmap] = useState(null)
  const [error, setError] = useState(null)
  const markersRef = useRef([])

  const key = import.meta.env.VITE_AMAP_KEY

  useEffect(() => {
    if (!key) {
      setError('缺少 VITE_AMAP_KEY，无法加载高德地图。请在 .env 文件中配置后重试。')
      return
    }

    let disposed = false

    Loader.load({
      key,
      version: '2.0'
    })
      .then((AMap) => {
        if (disposed) return
        setAmap(AMap)
        const mapInst = new AMap.Map(containerRef.current, {
          zoom,
          center: center ? [center.lng, center.lat] : undefined,
          viewMode: '2D',
          resizeEnable: true,
        })
        setMap(mapInst)
        if (onMapReady) onMapReady(mapInst)

        if (onClick) {
          mapInst.on('click', (e) => {
            const { lng, lat } = e.lnglat
            onClick({ lng, lat }, e)
          })
        }
      })
      .catch((err) => {
        console.error('AMap load failed', err)
        setError('高德地图加载失败，请检查网络或密钥配置。')
      })

    return () => {
      disposed = true
      // cleanup markers
      markersRef.current.forEach(m => m.setMap && m.setMap(null))
      markersRef.current = []
      if (map && map.destroy) {
        map.destroy()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update center/zoom when props change after map ready
  useEffect(() => {
    if (map && center) {
      map.setCenter([center.lng, center.lat])
    }
  }, [center, map])

  useEffect(() => {
    if (map && typeof zoom === 'number') {
      map.setZoom(zoom)
    }
  }, [zoom, map])

  // Update markers when props.markers changes
  useEffect(() => {
    if (!map || !amap) return
    // remove old markers
    markersRef.current.forEach(m => m.setMap && m.setMap(null))
    markersRef.current = []
    if (Array.isArray(markers)) {
      markers.forEach((mk) => {
        const marker = new amap.Marker({
          position: [mk.lng, mk.lat],
          title: mk.label || ''
        })
        marker.setMap(map)
        markersRef.current.push(marker)
      })
    }
  }, [markers, map, amap])

  if (error) {
    return (
      <div className="map-container" style={{ ...style }}>
        <div className="map-error">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      style={{ width: '100%', height: '400px', ...style }}
    />
  )
}
