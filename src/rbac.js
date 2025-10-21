function ensureRole(requiredRole) {
  return function (req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const role = req.user.role;
    const hierarchy = { user: 1, captain: 2, admin: 3 };
    if (Array.isArray(requiredRole)) {
      const ok = requiredRole.includes(role);
      if (!ok) return res.status(403).json({ error: 'Forbidden' });
      return next();
    }
    if (typeof requiredRole === 'string') {
      if (role !== requiredRole) return res.status(403).json({ error: 'Forbidden' });
      return next();
    }
    if (typeof requiredRole === 'number') {
      // allow min role level
      if ((hierarchy[role] || 0) < requiredRole) return res.status(403).json({ error: 'Forbidden' });
      return next();
    }
    return res.status(500).json({ error: 'RBAC misconfigured' });
  };
}

function isSelfOrAdmin(reqUser, targetUserId) {
  return reqUser.role === 'admin' || reqUser.sub === targetUserId;
}

module.exports = { ensureRole, isSelfOrAdmin };
