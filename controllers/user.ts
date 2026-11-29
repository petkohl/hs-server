import { sequelize } from 'database/models';
import { Avatar } from 'database/models/avatar';
import { Company } from 'database/models/company';
import { Permission } from 'database/models/permission';
import { Preferences } from 'database/models/preferences';
import { Profile } from 'database/models/profile/profile';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';
import {
  determineRolePermissions,
  validateRolePermissions,
} from 'utils/rolePermissions';
import { Op } from 'sequelize';

/**
 *Get current logged in user
 *@route Get /api/v1/auth/me
 *@access HR
 */
export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.scope('getMe').findByPk(req.user.user_id, {
    include: [
      {
        model: Preferences,
        attributes: ['language', 'theme', 'left_drawer', 'show_help'],
      },
      { model: Avatar },
      { model: Company, attributes: ['company_id', 'name', 'presentation'] },
      { model: Profile, include: [{ association: 'cv' }] },
      {
        model: Permission,
        through: { attributes: [] },
        attributes: ['permission_id', 'name', 'description'],
      },
    ],
  });

  if (!user) {
    return next(new ErrorResponse('User could not be found', 401));
  }

  // Lese Session-Daten
  const currentRole = (req.session as any).currentRole;
  const permissions = (req.session as any).userPermissions;
  const modules = (req.session as any).userModules;

  // console.log(req.session);

  // console.log('getMe - Session data:', {
  //   currentRole,
  //   permissions,
  //   modules
  // });

  const response = {
    ...user.toJSON(),
    role: currentRole || 'employee',
    permissions: permissions || ['profile:read'],
    modules: modules || ['dashboard', 'profile', 'goal-agreement', 'myOPC'],
  };

  res.status(200).json(response);
});

/**
 *Update a user
 *@route PUT /api/v1/user/
 *@access HR
 */
export const updateUser = asyncHandler(async (req, res, next) => {
  try {
    await sequelize.transaction(async (t) => {
      const { user_id } = req.user;
      // eslint-disable-next-line prefer-const
      let { first_name, last_name, gender } = req.body;
      if (gender === '') gender = null;

      await User.update(
        {
          first_name,
          last_name,
          gender,
          last_login: new Date(),
        },
        {
          where: { user_id },
          transaction: t,
        }
      );

      await Avatar.update(
        {
          initials: `${first_name[0]}${last_name[0]}`,
        },
        {
          where: { user_id },
          transaction: t,
        }
      );
    });
  } catch {
    return next(new ErrorResponse('User could not be updated', 400));
  }

  res.status(200).json({ success: true });
});

/**
 *Switch login type (employee/hr)
 *@route PUT /api/v1/user/switch-login-type
 *@access Authenticated
 */
export const switchRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;

  if (!role || !['employee', 'hr', 'template-admin'].includes(role)) {
    return next(new ErrorResponse('Invalid role', 400));
  }

  const user = await User.findByPk(req.user.user_id, {
    include: [
      {
        model: Permission,
        through: { attributes: [] },
        attributes: ['permission_id', 'name', 'description'],
      },
    ],
  });

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  // Validiere Role-Permissions
  if (!validateRolePermissions(user, role)) {
    return next(
      new ErrorResponse('User does not have required permissions', 403)
    );
  }

  // Bestimme neue Role-Permissions
  const { activePermissions, activeModules } = determineRolePermissions(
    user,
    role
  );

  // Session aktualisieren
  (req.session as any).currentRole = role;
  (req.session as any).userPermissions = activePermissions.map((p) => p.name);
  (req.session as any).userModules = activeModules;

  console.log('switchRole - Updated session:', {
    currentRole: (req.session as any).currentRole,
    permissions: (req.session as any).userPermissions,
    modules: (req.session as any).userModules,
  });

  res.status(200).json({
    success: true,
    role,
    permissions: activePermissions.map((p) => p.name),
    modules: activeModules,
    message: `Switched to ${role} mode`,
  });
});

/**
 *Update user preferences
 *@route PUT /api/v1/users/:user_id/preferences
 *@access HR
 */
export const updatePreferences = asyncHandler(async (req, res, next) => {
  const { user_id } = req.user;
  const { theme, language, left_drawer, show_help, matching_weights } = req.body;
  try {
    const updateData: any = {};
    if (theme !== undefined) updateData.theme = theme;
    if (language !== undefined) updateData.language = language;
    if (left_drawer !== undefined) updateData.left_drawer = left_drawer;
    if (show_help !== undefined) updateData.show_help = show_help;
    if (matching_weights !== undefined) updateData.matching_weights = matching_weights;
    
    const [_affectedCount, preferences] = await Preferences.update(
      updateData,
      {
        where: { user_id },
        returning: ['language', 'theme', 'left_drawer', 'show_help', 'matching_weights'],
      }
    );
    
    // Invalidate matched jobs cache when weights change
    if (matching_weights !== undefined) {
      const { invalidateMatchedJobsCache } = await import('controllers/recruiting/job_posting_matching');
      invalidateMatchedJobsCache(user_id).catch(console.error);
    }
    
    res.status(200).json(preferences[0]);
  } catch (err) {
    return next(new ErrorResponse(`Preferences could not be updated`, 404));
  }
});

/**
 * Get all HR users (for co-manager selection)
 * @route GET /api/v1/users/hr-users
 * @access Private (HR only)
 */
export const getHRUsers = asyncHandler(async (req, res, next) => {
  const currentUserId = req.user.user_id;

  const hrUsers = await User.findAll({
    where: {
      kind: 'hr',
      user_id: { [Op.ne]: currentUserId }, // Exclude current user
    },
    attributes: ['user_id', 'first_name', 'last_name', 'email', 'kind'],
    order: [['first_name', 'ASC'], ['last_name', 'ASC']],
  });

  res.status(200).json({
    success: true,
    count: hrUsers.length,
    data: hrUsers,
  });
});
