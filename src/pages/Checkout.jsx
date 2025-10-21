import React, { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import * as payments from '../api/payments'

export default function Checkout() {
  const location = useLocation()
  const state = location.state || {}

  const [passengers, setPassengers] = useState(Number(state.passengers) || 1)

  const price = Number(state.price) || 0
  const title = state.title || '示例航线'
  const voyageId = state.voyageId || 'VOY-DEMO'

  const total = useMemo(() => Math.max(1, passengers) * price, [passengers, price])

  const canSubmit = false // placeholder - payment coming soon

  async function handleSubmit(e) {
    e.preventDefault()
    // Demonstrate future API usage without actually calling a backend
    const order = /** @type {payments.CreateOrderRequest} */ ({
      voyageId,
      passengers: Math.max(1, passengers),
      unitPrice: price,
      currency: 'CNY'
    })
    console.log('模拟创建订单: ', order)
    alert('支付功能即将上线')
  }

  return (
    <div className="page">
      <h1>结算</h1>
      <form className="card" onSubmit={handleSubmit}>
        <div className="card-body">
          <div className="order-section">
            <h2>订单摘要</h2>
            <div className="summary-row"><span>航线</span><strong>{title}</strong></div>
            <div className="summary-row">
              <span>人数</span>
              <div className="qty">
                <button type="button" className="btn" onClick={() => setPassengers(p => Math.max(1, p - 1))}>-</button>
                <input
                  type="number"
                  min={1}
                  value={passengers}
                  onChange={(e) => setPassengers(() => Math.max(1, parseInt(e.target.value || '1', 10)))}
                />
                <button type="button" className="btn" onClick={() => setPassengers(p => p + 1)}>+</button>
              </div>
            </div>
            <div className="summary-row"><span>单价</span><strong>¥{price}</strong></div>
            <div className="summary-row total"><span>合计</span><strong>¥{total}</strong></div>
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <button type="submit" className="btn primary" disabled={!canSubmit}>即将上线</button>
          </div>
        </div>
      </form>
    </div>
  )
}
