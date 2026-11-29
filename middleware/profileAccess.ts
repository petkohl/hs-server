export async function canViewProfile(req, res, next) {
  const userId = req.user.user_id;
  const profileUserIdParam = req.params.user_id;

  const { session } = req;
  const userPermissions = session.userPermissions;

  // Validiere, dass profileId eine gültige Zahl ist
  if (!profileUserIdParam || isNaN(Number(profileUserIdParam))) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user_id parameter',
      errorCode: 'invalid_user_id',
    });
  }

  const profileUserId = Number(profileUserIdParam);

  // Eigene Daten - jeder darf sein eigenes Profil sehen
  if (userId === profileUserId) return next();

  // HR darf alle Profile sehen
  if (userPermissions.includes('profile:read', 'profile:write')) return next();

  // Employee darf nur sein eigenes Profil sehen (wurde oben bereits abgefangen)
  // Wenn wir hier ankommen, ist es ein Employee der ein fremdes Profil sehen will
  return res.status(403).json({
    success: false,
    message:
      'Kein Zugriff auf dieses Profil - nur HR kann fremde Profile einsehen',
    errorCode: 'access_denied',
  });
}
