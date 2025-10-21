const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware } = require('../auth');
const { ensureRole } = require('../rbac');
const { getDb, findBoatById, updateBoat, deleteBoat, findUserById } = require('../store');
const { boatSchema } = require('../validation');
const { audit } = require('../audit');

const router = express.Router();

// List boats - admin sees all, captain sees own
router.get('/', authMiddleware, (req, res) => {
  const { boats } = getDb();
  if (req.user.role === 'admin') return res.json({ boats });
  if (req.user.role === 'captain') {
    const own = boats.filter(b => b.captainId === req.user.sub);
    return res.json({ boats: own });
  }
  return res.status(403).json({ error: 'Forbidden' });
});

// Create boat - captain or admin
router.post('/', authMiddleware, ensureRole(['captain', 'admin']), (req, res) => {
  const { error, value } = boatSchema.validate(req.body || {});
  if (error) return res.status(400).json({ error: error.message });

  let captainId = value.captainId;
  if (req.user.role === 'captain') captainId = req.user.sub;
  if (!captainId) return res.status(400).json({ error: 'captainId required' });
  const captain = findUserById(captainId);
  if (!captain || captain.role !== 'captain') return res.status(400).json({ error: 'Invalid captainId' });

  const boat = { id: uuidv4(), ...value, captainId };
  getDb().boats.push(boat);
  audit(req.user, 'create', 'boat', boat.id, { captainId });
  res.status(201).json({ boat });
});

// Get boat - owner or admin
router.get('/:id', authMiddleware, (req, res) => {
  const boat = findBoatById(req.params.id);
  if (!boat) return res.status(404).json({ error: 'Boat not found' });
  if (req.user.role !== 'admin' && boat.captainId !== req.user.sub) return res.status(403).json({ error: 'Forbidden' });
  res.json({ boat });
});

// Update boat - owner or admin
router.put('/:id', authMiddleware, (req, res) => {
  const boat = findBoatById(req.params.id);
  if (!boat) return res.status(404).json({ error: 'Boat not found' });
  if (req.user.role !== 'admin' && boat.captainId !== req.user.sub) return res.status(403).json({ error: 'Forbidden' });

  const updatable = ['name', 'registrationNumber', 'capacity', 'documents', 'verificationStatus'];
  const updates = {};
  updatable.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
  const { error } = boatSchema.fork(['captainId'], schema => schema.forbidden()).validate({ ...boat, ...updates });
  if (error) return res.status(400).json({ error: error.message });

  const updated = updateBoat(boat.id, updates);
  audit(req.user, 'update', 'boat', boat.id, { updates: Object.keys(updates) });
  res.json({ boat: updated });
});

// Delete boat - owner or admin
router.delete('/:id', authMiddleware, (req, res) => {
  const boat = findBoatById(req.params.id);
  if (!boat) return res.status(404).json({ error: 'Boat not found' });
  if (req.user.role !== 'admin' && boat.captainId !== req.user.sub) return res.status(403).json({ error: 'Forbidden' });
  deleteBoat(boat.id);
  audit(req.user, 'delete', 'boat', boat.id);
  res.status(204).send();
});

module.exports = router;
