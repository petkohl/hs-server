export async function canViewHRData(req, res, next) {
  const userId = req.user.user_id;
  const targetUserIdParam = req.params.user_id;

  const { session } = req;
  const userPermissions = session.userPermissions;

  // Validiere, dass user_id eine gültige Zahl ist
  if (!targetUserIdParam || isNaN(Number(targetUserIdParam))) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user_id parameter',
      errorCode: 'invalid_user_id',
    });
  }

  const targetUserId = Number(targetUserIdParam);

  // Eigene Daten - jeder darf seine eigenen Daten sehen
  if (userId === targetUserId) return next();

  // HR darf alle Daten sehen wenn sie die entsprechenden Permissions haben
  if (userPermissions.includes('profile:read') || userPermissions.includes('profile:write')) {
    return next();
  }

  // Employee darf nur seine eigenen Daten sehen (wurde oben bereits abgefangen)
  // Wenn wir hier ankommen, ist es ein Employee der fremde Daten sehen will
  return res.status(403).json({
    success: false,
    message:
      'Kein Zugriff auf diese Daten - nur HR kann fremde Personaldaten einsehen',
    errorCode: 'access_denied',
  });
}

export async function canUpdateHRData(req, res, next) {
  const userId = req.user.user_id;
  const targetUserIdParam = req.params.user_id;

  const { session } = req;
  const userPermissions = session.userPermissions;

  // Validiere, dass user_id eine gültige Zahl ist
  if (!targetUserIdParam || isNaN(Number(targetUserIdParam))) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user_id parameter',
      errorCode: 'invalid_user_id',
    });
  }

  const targetUserId = Number(targetUserIdParam);

  // Eigene Daten - jeder darf seine eigenen Daten aktualisieren
  if (userId === targetUserId) {
    // Markiere im Request, dass es ein Self-Update ist (für Feld-Filterung im Controller)
    req.isSelfUpdate = true;
    return next();
  }

  // HR darf alle Daten aktualisieren wenn sie die entsprechenden Permissions haben
  if (userPermissions.includes('profile:write')) {
    req.isSelfUpdate = false;
    return next();
  }

  // Employee darf nur seine eigenen Daten aktualisieren (wurde oben bereits abgefangen)
  // Wenn wir hier ankommen, ist es ein Employee der fremde Daten aktualisieren will
  return res.status(403).json({
    success: false,
    message:
      'Kein Zugriff auf diese Daten - nur HR kann fremde Personaldaten aktualisieren',
    errorCode: 'access_denied',
  });
}

