import React from 'react'
import Map, { MapMarker } from '../shared/Map'

const buoys: MapMarker[] = [
  { id: 'b1', position: [121.4737, 31.2304], label: 'Buoy SH' },
  { id: 'b2', position: [114.0579, 22.5431], label: 'Buoy SZ' }
]

export default function DashboardSeaConditions() {
  return (
    <div>
      <p>Sea condition sensors and buoy locations displayed on the map.</p>
      <Map
        center={[116.397428, 39.90923]}
        markers={buoys}
        height={320}
      />
    </div>
  )
}
