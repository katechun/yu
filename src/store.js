const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const db = {
  users: [],
  boats: [],
  voyages: [],
  auditLogs: [],
  refreshTokens: []
};

function initStore() {
  if (db.users.length > 0) return;
  const adminId = uuidv4();
  const captainId = uuidv4();
  const passwordHash = bcrypt.hashSync('adminpass', 10);
  const captainPass = bcrypt.hashSync('captainpass', 10);

  db.users.push(
    {
      id: adminId,
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      kyc: {
        fullName: 'Admin User',
        status: 'verified',
        documents: []
      },
      adminMeta: { createdAt: new Date().toISOString() }
    },
    {
      id: captainId,
      email: 'captain@example.com',
      passwordHash: captainPass,
      role: 'captain',
      kyc: {
        fullName: 'Captain One',
        status: 'pending',
        documents: []
      },
      adminMeta: { createdAt: new Date().toISOString() }
    }
  );
}

function getDb() {
  return db;
}

function findUserByEmail(email) {
  return db.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
}

function findUserById(id) {
  return db.users.find(u => u.id === id);
}

function addUser(user) {
  db.users.push(user);
  return user;
}

function addBoat(boat) {
  db.boats.push(boat);
  return boat;
}

function findBoatById(id) {
  return db.boats.find(b => b.id === id);
}

function updateBoat(id, updates) {
  const b = findBoatById(id);
  if (!b) return null;
  Object.assign(b, updates);
  return b;
}

function deleteBoat(id) {
  const idx = db.boats.findIndex(b => b.id === id);
  if (idx === -1) return false;
  db.boats.splice(idx, 1);
  return true;
}

function addVoyage(voyage) {
  db.voyages.push(voyage);
  return voyage;
}

function findVoyageById(id) {
  return db.voyages.find(v => v.id === id);
}

function updateVoyage(id, updates) {
  const v = findVoyageById(id);
  if (!v) return null;
  Object.assign(v, updates);
  return v;
}

function addAuditLog(entry) {
  db.auditLogs.push({ id: uuidv4(), timestamp: new Date().toISOString(), ...entry });
}

function getAuditLogs() {
  return db.auditLogs.slice().reverse();
}

function addRefreshToken(token, userId) {
  db.refreshTokens.push({ token, userId, createdAt: Date.now() });
}

function removeRefreshToken(token) {
  const idx = db.refreshTokens.findIndex(t => t.token === token);
  if (idx !== -1) db.refreshTokens.splice(idx, 1);
}

function findRefreshToken(token) {
  return db.refreshTokens.find(t => t.token === token);
}

module.exports = {
  initStore,
  getDb,
  findUserByEmail,
  findUserById,
  addUser,
  addBoat,
  findBoatById,
  updateBoat,
  deleteBoat,
  addVoyage,
  findVoyageById,
  updateVoyage,
  addAuditLog,
  getAuditLogs,
  addRefreshToken,
  removeRefreshToken,
  findRefreshToken
};
