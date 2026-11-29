/**
 * Konsolidierte Rollen-Middleware
 * 
 * Alle Rollen-Prüfungen laufen über diese Middleware.
 * KEINE Rollen-Checks direkt in Controllern!
 */

import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

/**
 * Basis: User muss authentifiziert sein
 * Sollte als erste Middleware verwendet werden
 */
export const protect = asyncHandler(async (req, res, next) => {
  const { user } = req;

  if (!user) {
    return next(
      new ErrorResponse('You are not authorized', 401, 'unauthorized')
    );
  }

  next();
});

/**
 * Prüft ob User eine bestimmte Rolle hat (basierend auf session.currentRole)
 * @param roles - Array von erlaubten Rollen ('employee', 'hr')
 * 
 * Beispiel:
 * router.get('/admin', protect, requireRole('hr'), adminController);
 */
export const requireRole = (...roles: string[]) => {
  return asyncHandler(async (req, res, next) => {
    const { session, user } = req;

    if (!user) {
      return next(new ErrorResponse('You are not authorized', 401));
    }

    const currentRole = (session as any)?.currentRole;

    if (!currentRole || !roles.includes(currentRole)) {
      return next(
        new ErrorResponse(
          `Access denied - Required role: ${roles.join(' or ')}. Current role: ${currentRole || 'not set'}`,
          403
        )
      );
    }

    next();
  });
};

/**
 * Prüft ob User bestimmte Permissions hat
 * @param permissions - Array von benötigten Permissions (z.B. 'admin:all', 'profile:write')
 * 
 * Prüft zuerst session.userPermissions (schnell),
 * falls nicht vorhanden, prüft direkt in DB
 */
export const requirePermission = (...permissions: string[]) => {
  return asyncHandler(async (req, res, next) => {
    const { session, user } = req;

    if (!user) {
      return next(new ErrorResponse('You are not authorized', 401));
    }

    // 1. Prüfe Session (schnell)
    const sessionPermissions = (session as any)?.userPermissions || [];
    const hasSessionPermission = permissions.some((permission) =>
      sessionPermissions.includes(permission)
    );

    if (hasSessionPermission) {
      return next();
    }

    // 2. Fallback: Prüfe DB (wenn Session leer)
    if (user.permissions && user.permissions.length > 0) {
      const hasDbPermission = permissions.some((permission) =>
        user.permissions?.some((p: any) => p.name === permission)
      );

      if (hasDbPermission) {
        return next();
      }
    }

    return next(
      new ErrorResponse(
        `Access denied - Required permission: ${permissions.join(' or ')}`,
        403
      )
    );
  });
};

/**
 * Kombiniert: Prüft Rolle UND Permission
 * @param role - Erforderliche Rolle
 * @param permissions - Array von benötigten Permissions
 */
export const requireRoleAndPermission = (
  role: string,
  ...permissions: string[]
) => {
  return asyncHandler(async (req, res, next) => {
    const { session, user } = req;

    if (!user) {
      return next(new ErrorResponse('You are not authorized', 401));
    }

    // 1. Prüfe Rolle
    const currentRole = (session as any)?.currentRole;
    if (currentRole !== role) {
      return next(
        new ErrorResponse(
          `Access denied - Required role: ${role}. Current role: ${currentRole || 'not set'}`,
          403
        )
      );
    }

    // 2. Prüfe Permissions
    const sessionPermissions = (session as any)?.userPermissions || [];
    const hasSessionPermission = permissions.some((permission) =>
      sessionPermissions.includes(permission)
    );

    if (hasSessionPermission) {
      return next();
    }

    // Fallback: Prüfe DB
    if (user.permissions && user.permissions.length > 0) {
      const hasDbPermission = permissions.some((permission) =>
        user.permissions?.some((p: any) => p.name === permission)
      );

      if (hasDbPermission) {
        return next();
      }
    }

    return next(
      new ErrorResponse(
        `Access denied - Required permission: ${permissions.join(' or ')}`,
        403
      )
    );
  });
};

// ====================================
// SPEZIALISIERTE MIDDLEWARE (Shortcuts)
// ====================================

/**
 * Prüft ob User HR ist (Rolle + HR-Berechtigung)
 */
export const requireHr = requireRole('hr');

/**
 * Prüft ob User Employee ist
 */
export const requireEmployee = requireRole('employee');

/**
 * Prüft ob User Template-Admin ist
 */
export const requireTemplateAdmin = requireRole('template-admin');

/**
 * Prüft ob User HR-Admin ist (HR-Rolle + admin:all Permission)
 */
export const requireHrAdmin = requireRoleAndPermission('hr', 'admin:all');

/**
 * Prüft ob User HR ist UND mindestens eine Goal-Agreement Permission hat
 */
export const requireHrGoalAgreement = requireRoleAndPermission(
  'hr',
  'goal-agreement:create',
  'goal-agreement:write',
  'goal-agreement:read',
  'admin:all'
);

/**
 * Prüft ob User HR ist UND Profile-Permissions hat
 */
export const requireHrProfile = requireRoleAndPermission(
  'hr',
  'profile:read',
  'profile:write',
  'admin:all'
);

/**
 * Prüft ob User Template-Admin ist UND Template-Permissions hat
 */
export const requireTemplateAdminPermissions = requireRoleAndPermission(
  'template-admin',
  'template-admin:all',
  'template-admin:goal-agreement',
  'goal-agreement:create',
  'goal-agreement:write',
  'goal-agreement:read',
  'admin:all'
);

