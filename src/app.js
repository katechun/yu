const express = require('express');
const authRoutes = require('./routes/auth');
const captainRoutes = require('./routes/captains');
const boatRoutes = require('./routes/boats');
const voyageRoutes = require('./routes/voyages');
const { authMiddleware } = require('./auth');
const { ensureRole } = require('./rbac');
const { getAuditLogs } = require('./audit');

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'maritime-platform-api' });
});

app.use('/auth', authRoutes);
app.use('/captains', captainRoutes);
app.use('/boats', boatRoutes);
app.use('/voyages', voyageRoutes);

// Admin audit logs endpoint
app.get('/admin/audit', authMiddleware, ensureRole('admin'), (req, res) => {
  res.json({ logs: getAuditLogs() });
});

module.exports = app;
