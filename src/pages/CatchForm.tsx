import React from 'react'
import Map from '../shared/Map'

export default function CatchForm() {
  const [location, setLocation] = React.useState<[number, number] | null>(null)

  return (
    <div>
      <label style={{ display: 'block', marginBottom: 8 }}>Pick catch location:</label>
      <Map
        center={[116.397428, 39.90923]}
        height={320}
        onLocationPick={(lnglat) => setLocation(lnglat)}
        showCurrentLocation
      />
      <div style={{ marginTop: 8 }}>
        <strong>Selected:</strong>{' '}
        {location ? `${location[0].toFixed(6)}, ${location[1].toFixed(6)}` : '—'}
      </div>
    </div>
  )
}
