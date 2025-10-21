import React, { useState, useMemo } from 'react'
import Map from './Map'

/**
 * LocationPicker component wraps Map and lets user pick a location by clicking.
 * Props:
 * - value: { lng, lat } | null
 * - onChange: function(value)
 */
export default function LocationPicker({ value, onChange }) {
  const [selected, setSelected] = useState(value || null)

  const markers = useMemo(() => {
    return selected ? [{ ...selected }] : []
  }, [selected])

  function handleClick(pos) {
    setSelected(pos)
    if (onChange) onChange(pos)
  }

  return (
    <div>
      <Map
        center={selected || { lng: 121.4737, lat: 31.2304 }}
        zoom={selected ? 14 : 11}
        markers={markers}
        onClick={(pos) => handleClick(pos)}
      />
      <div className="picker-info">
        {selected ? (
          <span>已选择坐标：{selected.lng.toFixed(6)}, {selected.lat.toFixed(6)}</span>
        ) : (
          <span>点击地图选择位置</span>
        )}
      </div>
    </div>
  )
}
