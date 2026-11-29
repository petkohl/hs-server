import crypto from 'crypto';
import { sequelize } from 'database/models';
import { Avatar } from 'database/models/avatar';
import { Company } from 'database/models/company';
import { Permission } from 'database/models/permission';
import { Preferences } from 'database/models/preferences';
import { Profile } from 'database/models/profile/profile';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import passport from 'passport';
import ErrorResponse from 'utils/errorResponse';
import {
  determineRolePermissions,
  validateRolePermissions,
} from 'utils/rolePermissions';
import sendEmail from 'utils/sendEmail';
import stringToColor from 'utils/stringToColor';

// Session-Cache entfernt - verwende einfache Session-Logik

/**
 *Register as company user or hr user. Create company if there is no company yet.
 *@route Post /api/v1/auth/register
 *@access Public
 */
export const register = asyncHandler(async (req, res, next) => {
  const { email, password, companyName, theme, language } = req.body;

  const isCompanyRegistration = companyName !== '';

  // Check for already existing user
  const existingUser = await User.findOne({
    where: { email },
  });
  if (existingUser) {
    return next(new ErrorResponse('User already exists', 401));
  }

  if (isCompanyRegistration) {
    const existingCompany = await Company.findOne({
      where: { name: companyName },
    });

    if (existingCompany) {
      await sequelize.transaction(async (t) => {
        const user = await User.create(
          {
            email,
            password,

            modules: ['company', 'profile'],
            last_login: new Date(),
            preferences: {
              theme,
              language,
              left_drawer: 'open',
              show_help: true,
            },
            profile: { cv: {} },
            company_id: existingCompany.company_id,
            avatar: {
              type: 'initials',
              initials: email[0].toUpperCase(),
              user_color: stringToColor(email),
            },
          },
          {
            // https://sequelize.org/docs/v6/advanced-association-concepts/creating-with-associations/
            include: [Preferences, Profile, Avatar, Company],
            transaction: t,
          }
        );

        return req.login(user, () => {
          res.status(200).json({
            isAuthenticated: true,
          });
        });
      });
    } else {
      await sequelize.transaction(async (t) => {
        const user = await User.create(
          {
            email,
            password,

            modules: ['dashboard', 'profile'],
            last_login: new Date(),
            preferences: {
              theme,
              language,
              left_drawer: 'open',
              show_help: true,
            },
            profile: { cv: {} },
            company: { name: companyName },
            avatar: {
              type: 'initials',
              initials: email[0].toUpperCase(),
              user_color: stringToColor(email),
            },
          },
          {
            // https://sequelize.org/docs/v6/advanced-association-concepts/creating-with-associations/
            include: [Company, Preferences, Profile, Avatar],
            transaction: t,
          }
        );

        return req.login(user, () => {
          res.status(200).json({
            isAuthenticated: true,
          });
        });
      });
    }
  }

  if (!isCompanyRegistration) {
    await sequelize.transaction(async (t) => {
      const user = await User.create(
        {
          email,
          password,

          modules: ['dashboard', 'profile', 'jobs'],
          last_login: new Date(),
          preferences: {
            theme,
            language,
            left_drawer: 'open',
            show_help: true,
          },
          profile: { cv: {} }, // create empty profile with cv
          avatar: {
            type: 'initials',
            initials: email[0].toUpperCase(),
            user_color: stringToColor(email),
          },
        },
        {
          include: [Preferences, Profile, Avatar],
          transaction: t,
        }
      );

      return req.login(user, () => {
        res.status(200).json({
          isAuthenticated: true,
        });
      });
    });
  }
});

export const login = asyncHandler(async (req, res, next) => {
  const { loginType = 'employee' } = req.body;

  passport.authenticate('local', async (err, user, info) => {
    if (user) {
      user = await User.scope('getMe').findOne({
        where: { user_id: user.user_id },
        include: [
          {
            model: Permission,
            through: { attributes: [] },
            attributes: ['permission_id', 'name', 'description'],
          },
        ],
      });
    }
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({ isAuthenticated: false });
    }

    // Validiere Role-Permissions
    if (!validateRolePermissions(user, loginType)) {
      const errorMessages: Record<string, string> = {
        hr: 'Keine HR-Berechtigung für diesen User',
        'template-admin': 'Keine Template-Admin-Berechtigung für diesen User',
      };
      return res.status(403).json({
        isAuthenticated: false,
        message: errorMessages[loginType] || 'Keine Berechtigung für diese Rolle',
      });
    }

    // Bestimme Role-Permissions
    const { activePermissions, activeModules } = determineRolePermissions(
      user,
      loginType
    );

    console.log('Login - Determined permissions and modules:', {
      loginType,
      permissions: activePermissions.map((p) => p.name),
      modules: activeModules,
    });

    // Aktualisiere last_login
    await User.update(
      { last_login: new Date() },
      { where: { user_id: user.user_id } }
    );

    // Setze Session-Daten mit Passport
    req.login(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }

      // Role-Daten in Session speichern
      (req.session as any).currentRole = loginType;
      (req.session as any).userPermissions = activePermissions.map(
        (p) => p.name
      );
      (req.session as any).userModules = activeModules;

      console.log('Login - Set session data:', {
        currentRole: (req.session as any).currentRole,
        permissions: (req.session as any).userPermissions,
        modules: (req.session as any).userModules,
      });

      res.status(200).json({
        isAuthenticated: true,
        user: {
          user_id: user.user_id,
          role: loginType,
          permissions: activePermissions.map((p) => p.name),
          modules: activeModules,
        },
      });
    });
  })(req, res, next);
});

export const logout = asyncHandler(async (req, res, next) => {
  // since passport 0.6.0 req.logout requires a callback function
  // https://medium.com/passportjs/fixing-session-fixation-b2b68619c51d

  // Setze last_logout bevor der Benutzer ausgeloggt wird
  if (req.user) {
    try {
      await User.update(
        { last_logout: new Date() },
        { where: { user_id: req.user.user_id } }
      );
    } catch (err) {
      return next(err);
    }
  }

  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }

      res.status(200).json({
        isAuthenticated: false,
      });
    });
  });
});

/**
 *Update password
 *@route PUT /api/v1/auth/update-password/:user_id
 *@access HR
 */
export const updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.scope('login').findOne({
    where: { user_id: req.user.user_id },
  });

  user.comparePassword(req.body.currentPassword, async function (err, isMatch) {
    if (isMatch === false) {
      return next(new ErrorResponse('Password is incorrect', 401));
    }
    if (isMatch === true) {
      user.password = user.hashPassword(req.body.newPassword);
      await user.save();
      return res.status(200).json({ success: true });
    }
    return next(new ErrorResponse('Password is incorrect', 401));
  });
});

/**
 *Forgot password
 *@route Post /api/v1/auth/forgot-password
 *@access Public
 */
export const forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({
    where: { email: req.body.email },
  });

  if (!user) {
    return next(new ErrorResponse('There is no user with that email', 404));
  }

  // Get reset token
  const resetToken = user.getResetPasswordToken();

  await user.save();

  // Create reset url
  const resetUrl = `${req.protocol}://localhost:3000/reset-password/${resetToken}`;
  // const resetUrl = `${req.protocol}://${req.get(
  //   'host'
  // )}/reset-password/${resetToken}`;

  const message = `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
  Please click on the following link, or paste this into your browser to complete the process:\n\n
  ${resetUrl}\n\n
  If you did not request this, please ignore this email and your password will remain unchanged.\n`;

  try {
    await sendEmail({
      // email: user.email,
      email: 'julian.leweling@gmx.de',
      subject: 'Password reset token',
      message,
    });

    res.status(200).json({ success: true });
  } catch (error) {
    //console.log(err);
    user.reset_password_token = undefined;
    user.reset_password_expire = undefined;

    await user.save();
    return next(new ErrorResponse('Email could not be send', 500));
  }
});

/**
 *Reset password
 *@route PUT /api/v1/auth/reset-password/:resettoken
 *@access Public
 */
export const resetPassword = asyncHandler(async (req, res, next) => {
  const { password } = req.body;
  // Get hashed token
  // Debug logs removed

  const reset_password_token = crypto
    .createHash('sha256')
    .update(req.params.reset_token)
    .digest('hex');

  const user = await User.findOne({
    where: {
      reset_password_token,
    },
  });
  if (!user) {
    return next(new ErrorResponse('Invalid token', 400));
  }

  user.password = user.hashPassword(password);
  user.reset_password_token = null;
  user.reset_password_expire = null;
  await user.save();

  res.status(200).json(user);
});

/**
 *Delete Account
 *@route DELETE /api/v1/auth/unregister
 *@access HR
 */
export const unregister = asyncHandler(async (req, res, next) => {
  const { user } = req;

  await User.destroy({ where: { user_id: user.user_id } });

  req.logout(function (err) {
    if (err) {
      return next(err);
    }

    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }

      res.status(200).json({
        isAuthenticated: false,
      });
    });
  });
});
