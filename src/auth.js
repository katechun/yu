const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { findUserByEmail, findUserById, addRefreshToken, findRefreshToken, removeRefreshToken } = require('./store');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
const REFRESH_TOKEN_TTL = process.env.REFRESH_TOKEN_TTL || '7d';

function buildClaims(user) {
  const kycStatus = user.kyc?.status || 'unverified';
  return {
    sub: user.id,
    role: user.role,
    email: user.email,
    kycVerified: kycStatus === 'verified',
    kycStatus
  };
}

function signAccessToken(user) {
  const claims = buildClaims(user);
  return jwt.sign(claims, JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
}

function signRefreshToken(user) {
  const claims = buildClaims(user);
  const token = jwt.sign({ ...claims, type: 'refresh' }, JWT_SECRET, { expiresIn: REFRESH_TOKEN_TTL });
  addRefreshToken(token, user.id);
  return token;
}

function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'Missing Authorization header' });
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Invalid Authorization header' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function refreshTokenHandler(req, res) {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'Missing token' });
  const stored = findRefreshToken(token);
  if (!stored) return res.status(401).json({ error: 'Invalid refresh token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.type !== 'refresh') throw new Error('Invalid refresh token type');
    const user = findUserById(payload.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    // rotate token
    removeRefreshToken(token);
    return res.json({ accessToken, refreshToken, claims: buildClaims(user) });
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
}

module.exports = { authMiddleware, signAccessToken, signRefreshToken, refreshTokenHandler, verifyPassword, buildClaims };
