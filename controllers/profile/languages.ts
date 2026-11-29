import { sequelize } from 'database/models/index.ts';
import { Language } from 'database/models/profile/language.ts';
import { Profile } from 'database/models/profile/profile.ts';
import { Profile_Language } from 'database/models/profile/profile_language.ts';
import asyncHandler from 'middleware/async.ts';
import ErrorResponse from 'utils/errorResponse.ts';

/**
 *Get available languages
 *@route GET /api/v1/profile/available-languages
 *@access Public
 */
export const getAvailableLanguages = asyncHandler(async (req, res, next) => {
  const languages = await Language.findAll();
  res.status(200).json(languages);
});

/**
 *Get languages
 *@route GET /api/v1/profile/languages
 *@access Public
 */
export const getLanguages = asyncHandler(async (req, res, next) => {
  let profile_id = parseInt(req.params.profile_id); // looking at someone else's profile
  if (!profile_id) profile_id = req.user.profile.profile_id; // default to own profile

  const languages = await Language.findAll({
    include: [
      {
        model: Profile_Language,
        where: { profile_id },
        attributes: ['proficiency'],
      },
    ],
    order: [
      [
        // { model: Profile_Language, as: 'profile_languages' },
        'profile_languages',
        'created_at',
        'ASC',
      ],
    ],
  });

  res.status(200).json(languages);
});

/**
 *Create or associate language
 *@route POST /api/v1/profile/languages
 *@access Private
 */
export const setLanguage = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { iso_code, proficiency } = req.body;

  try {
    await sequelize.transaction(async (t) => {
      const profile = await Profile.scope('lookup').findOne({
        where: { profile_id },
        transaction: t,
      });

      const language = await Language.findOne({
        where: { iso_code },
        transaction: t,
      });

      if (!language) {
        return next(
          new ErrorResponse('Language not found', 404, 'language_not_found')
        );
      }

      // create or update association with proficiency
      await profile.addLanguage(language, {
        through: { proficiency },
        transaction: t,
      });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 * Remove language association and delete language if not needed anymore
 *@route DELETE /api/v1/profile/language/:language_id
 *@access Private
 */
export const deleteLanguage = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { language_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      const association = await Profile_Language.findOne({
        where: { language_id, profile_id },
        transaction: t,
      });
      if (!association) {
        throw new Error('No such language in profile');
      }

      await association.destroy({ transaction: t });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse(error, 400));
  }
});
