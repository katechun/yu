const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware } = require('../auth');
const { ensureRole, isSelfOrAdmin } = require('../rbac');
const { getDb, findUserById } = require('../store');
const { kycSchema } = require('../validation');
const { audit } = require('../audit');

const router = express.Router();

// List all captains - admin only
router.get('/', authMiddleware, ensureRole('admin'), (req, res) => {
  const { users } = getDb();
  const captains = users.filter(u => u.role === 'captain').map(u => ({ id: u.id, email: u.email, role: u.role, kyc: u.kyc, adminMeta: u.adminMeta }));
  res.json({ captains });
});

// Create a captain - admin only
router.post('/', authMiddleware, ensureRole('admin'), (req, res) => {
  const { users } = getDb();
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(400).json({ error: 'Email already exists' });
  const bcrypt = require('bcryptjs');
  const user = {
    id: uuidv4(),
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    role: 'captain',
    kyc: { status: 'unverified', documents: [] },
    adminMeta: { createdAt: new Date().toISOString(), verificationStatus: 'unverified' }
  };
  users.push(user);
  audit(req.user, 'create', 'captain', user.id, { email });
  res.status(201).json({ captain: { id: user.id, email: user.email } });
});

// Get captain profile - self or admin
router.get('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const user = findUserById(id);
  if (!user || user.role !== 'captain') return res.status(404).json({ error: 'Captain not found' });
  if (!isSelfOrAdmin(req.user, id)) return res.status(403).json({ error: 'Forbidden' });
  res.json({ captain: { id: user.id, email: user.email, role: user.role, kyc: user.kyc, adminMeta: user.adminMeta } });
});

// Update captain profile (KYC etc.) - self or admin
router.put('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const user = findUserById(id);
  if (!user || user.role !== 'captain') return res.status(404).json({ error: 'Captain not found' });
  if (!isSelfOrAdmin(req.user, id)) return res.status(403).json({ error: 'Forbidden' });

  // allow updating kyc via nested object
  const { kyc } = req.body || {};
  if (kyc) {
    const { error, value } = kycSchema.validate(kyc);
    if (error) return res.status(400).json({ error: error.message });
    // non-admin cannot set status directly
    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && value.status && value.status !== 'pending') {
      return res.status(400).json({ error: 'Only admin can set KYC status to verified/rejected' });
    }
    user.kyc = { ...user.kyc, ...value };
    if (!isAdmin) {
      user.kyc.status = 'pending';
    }
  }

  audit(req.user, 'update', 'captain', user.id, { fields: Object.keys(req.body || {}) });
  res.json({ captain: { id: user.id, email: user.email, role: user.role, kyc: user.kyc, adminMeta: user.adminMeta } });
});

// Delete captain - admin only
router.delete('/:id', authMiddleware, ensureRole('admin'), (req, res) => {
  const { id } = req.params;
  const db = getDb();
  const idx = db.users.findIndex(u => u.id === id && u.role === 'captain');
  if (idx === -1) return res.status(404).json({ error: 'Captain not found' });
  db.users.splice(idx, 1);
  audit(req.user, 'delete', 'captain', id);
  res.status(204).send();
});

module.exports = router;
