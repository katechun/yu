/**
 * Payment API placeholder - defines interfaces for future payment flow.
 */

/**
 * @typedef {Object} CreateOrderRequest
 * @property {string} voyageId
 * @property {number} passengers
 * @property {number} unitPrice
 * @property {string} currency - e.g. 'CNY'
 */

/**
 * @typedef {Object} Order
 * @property {string} orderId
 * @property {string} voyageId
 * @property {number} amount
 * @property {string} currency
 * @property {number} passengers
 * @property {string} status - e.g. 'PENDING' | 'PAID' | 'CANCELLED'
 */

/**
 * @typedef {Object} PaymentInitRequest
 * @property {string} orderId
 * @property {string} method - e.g. 'alipay' | 'wechat' | 'card'
 */

/**
 * @typedef {Object} PaymentSession
 * @property {string} sessionId
 * @property {string} provider
 * @property {string} redirectUrl
 */

/**
 * @param {CreateOrderRequest} req
 * @returns {Promise<Order>}
 */
export async function createOrder(req) {
  // Placeholder - to be implemented with backend service
  const amount = req.unitPrice * req.passengers
  return Promise.resolve({
    orderId: 'ORDER-DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    voyageId: req.voyageId,
    amount,
    currency: req.currency || 'CNY',
    passengers: req.passengers,
    status: 'PENDING',
  })
}

/**
 * @param {PaymentInitRequest} req
 * @returns {Promise<PaymentSession>}
 */
export async function initiatePayment(req) {
  // Placeholder - to be implemented with payment provider SDK
  return Promise.resolve({
    sessionId: 'PAY-DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    provider: req.method,
    redirectUrl: '/payment/redirect',
  })
}
