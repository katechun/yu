import React, { useState } from 'react'
import LocationPicker from '../components/LocationPicker'

export default function CatchCreate() {
  const [pos, setPos] = useState(null)

  return (
    <div className="page">
      <h1>创建渔获</h1>
      <p>选择上船地点（LocationPicker 使用高德地图）。</p>
      <LocationPicker value={pos} onChange={setPos} />
      <div className="actions" style={{ marginTop: 16 }}>
        <button className="btn" disabled={!pos}>保存（示例）</button>
      </div>
    </div>
  )
}
