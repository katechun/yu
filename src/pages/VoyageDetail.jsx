import React from 'react'
import { Link, useParams } from 'react-router-dom'
import Map from '../components/Map'

export default function VoyageDetail() {
  const { id } = useParams()
  // Example dock location: Shanghai The Bund
  const dock = { lng: 121.490317, lat: 31.241701 }
  const voyage = {
    id,
    title: '黄浦江夜游',
    price: 199,
    dock,
  }

  return (
    <div className="page">
      <h1>航线详情</h1>
      <div className="card">
        <div className="card-body">
          <h2>{voyage.title}</h2>
          <p>票价（每人）：¥{voyage.price}</p>
          <div style={{ marginTop: 12 }}>
            <Map center={dock} zoom={14} markers={[{ ...dock, label: '登船码头' }]} />
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <Link
              to="/checkout"
              state={{ voyageId: voyage.id, title: voyage.title, price: voyage.price, passengers: 1, dock: voyage.dock }}
              className="btn primary"
            >
              去结算
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
