'use strict';

const { AuditLog } = require('../modules/auth/models');

const auditMiddleware = (action, entity, resolveEntityId, resolveDiff) => {
  return async (req, res, next) => {
    try {
      res.on('finish', async () => {
        try {
          if (!req.user || res.statusCode >= 400) {
            return;
          }

          let entityId = null;
          if (typeof resolveEntityId === 'function') {
            entityId = resolveEntityId(req, res);
          }

          let beforeData = null;
          let afterData = null;
          if (typeof resolveDiff === 'function') {
            const result = resolveDiff(req, res) || {};
            beforeData = result.before || null;
            afterData = result.after || null;
          }

          await AuditLog.create({
            user_id: req.user.id,
            action,
            entity,
            entity_id: entityId ? String(entityId) : null,
            ip_address: req.ip || req.headers['x-forwarded-for'] || null,
            user_agent: req.headers['user-agent'] || null,
            before_data: beforeData,
            after_data: afterData,
          });
        } catch (error) {
          // Intentionally swallowed: audit failure must not block API response.
        }
      });

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

module.exports = auditMiddleware;
