const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware } = require('../auth');
const { ensureRole } = require('../rbac');
const { getDb, addVoyage, findVoyageById, updateVoyage, findBoatById } = require('../store');
const { voyageSchema } = require('../validation');
const { audit } = require('../audit');

const router = express.Router();

// List voyages - admin all, captain own boat voyages
router.get('/', authMiddleware, (req, res) => {
  const { voyages } = getDb();
  if (req.user.role === 'admin') return res.json({ voyages });
  if (req.user.role === 'captain') {
    const own = voyages.filter(v => v.captainId === req.user.sub);
    return res.json({ voyages: own });
  }
  return res.status(403).json({ error: 'Forbidden' });
});

// Create voyage - captain only
router.post('/', authMiddleware, ensureRole('captain'), (req, res) => {
  const { error, value } = voyageSchema.validate(req.body || {});
  if (error) return res.status(400).json({ error: error.message });

  const boat = findBoatById(value.boatId);
  if (!boat || boat.captainId !== req.user.sub) return res.status(400).json({ error: 'Invalid boatId' });

  const voyage = { id: uuidv4(), ...value, captainId: req.user.sub, status: 'pending' };
  addVoyage(voyage);
  audit(req.user, 'create', 'voyage', voyage.id, { boatId: voyage.boatId });
  res.status(201).json({ voyage });
});

// Get voyage - admin or owner
router.get('/:id', authMiddleware, (req, res) => {
  const v = findVoyageById(req.params.id);
  if (!v) return res.status(404).json({ error: 'Voyage not found' });
  if (req.user.role !== 'admin' && v.captainId !== req.user.sub) return res.status(403).json({ error: 'Forbidden' });
  res.json({ voyage: v });
});

// Approve voyage - admin
router.put('/:id/approve', authMiddleware, ensureRole('admin'), (req, res) => {
  const v = findVoyageById(req.params.id);
  if (!v) return res.status(404).json({ error: 'Voyage not found' });
  const updated = updateVoyage(v.id, { status: 'approved', approval: { by: req.user.sub, at: new Date().toISOString() } });
  audit(req.user, 'approve', 'voyage', v.id);
  res.json({ voyage: updated });
});

// Reject voyage - admin
router.put('/:id/reject', authMiddleware, ensureRole('admin'), (req, res) => {
  const v = findVoyageById(req.params.id);
  if (!v) return res.status(404).json({ error: 'Voyage not found' });
  const reason = (req.body || {}).reason || 'unspecified';
  const updated = updateVoyage(v.id, { status: 'rejected', rejection: { by: req.user.sub, at: new Date().toISOString(), reason } });
  audit(req.user, 'reject', 'voyage', v.id, { reason });
  res.json({ voyage: updated });
});

module.exports = router;
