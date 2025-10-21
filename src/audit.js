const { addAuditLog, getAuditLogs } = require('./store');

function audit(actor, action, entity, entityId, details) {
  addAuditLog({
    actorId: actor.sub,
    actorRole: actor.role,
    action,
    entity,
    entityId,
    details: details || {}
  });
}

module.exports = { audit, getAuditLogs };
