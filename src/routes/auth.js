const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { findUserByEmail, addUser } = require('../store');
const { signAccessToken, signRefreshToken, refreshTokenHandler, verifyPassword, buildClaims } = require('../auth');

const router = express.Router();

router.post('/register', (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  if (findUserByEmail(email)) return res.status(400).json({ error: 'Email already registered' });
  if (role === 'admin') return res.status(403).json({ error: 'Cannot self-register as admin' });

  const passwordHash = bcrypt.hashSync(password, 10);
  const user = {
    id: uuidv4(),
    email,
    passwordHash,
    role: role === 'captain' ? 'captain' : 'user',
    kyc: { status: 'unverified', documents: [] },
    adminMeta: { createdAt: new Date().toISOString(), verificationStatus: 'unverified' }
  };
  addUser(user);
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  res.status(201).json({ user: { id: user.id, email: user.email, role: user.role }, accessToken, refreshToken, claims: buildClaims(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = findUserByEmail(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  if (!verifyPassword(password, user.passwordHash)) return res.status(401).json({ error: 'Invalid credentials' });
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  res.json({ accessToken, refreshToken, claims: buildClaims(user) });
});

router.post('/refresh', refreshTokenHandler);

module.exports = router;
