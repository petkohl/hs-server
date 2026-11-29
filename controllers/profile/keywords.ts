import { sequelize } from 'database/models';
import { Keyword } from 'database/models/profile/keyword';
import { Profile } from 'database/models/profile/profile';
import { Profile_Keyword } from 'database/models/profile/profile_keyword';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

/**
 *Get all keywords
 *@route GET /api/v1/profile/keywords
 *@access Private
 */
export const getKeywords = asyncHandler(async (req, res, next) => {
  let profile_id = parseInt(req.params.profile_id);
  if (!profile_id) profile_id = req.user.profile.profile_id; // default to own profile

  try {
    const keywords = await Keyword.findAll({
      include: [
        {
          model: Profile_Keyword,
          where: {
            profile_id,
          },
          attributes: [],
        },
      ],
      attributes: ['keyword_id', 'title'],
      order: [[Profile_Keyword, 'created_at', 'ASC']],
    });

    res.status(200).json(keywords);
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'generic_error'));
  }
});

/**
 *Create or associate keyword
 *@route POST /api/v1/profile/keyword
 *@access Private
 */
export const setKeyword = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { title } = req.body;

  try {
    await sequelize.transaction(async (t) => {
      const profile = await Profile.scope('lookup').findOne({
        where: { profile_id },
        transaction: t,
      });

      const keyword = await Keyword.findOrCreate({
        where: { title },
        transaction: t,
      });

      const action = await Profile_Keyword.findOrCreate({
        where: {
          profile_id: profile.profile_id,
          keyword_id: keyword[0].keyword_id,
        },
        transaction: t,
      });
      if (action[1] === false) {
        return next(
          new ErrorResponse(
            'Keyword already assigned',
            400,
            'keyword_already_assigned'
          )
        );
      }

      res.status(200).json({ success: true, action });
    });
  } catch (error) {
    console.log(error.message);
  }
});

/**
 *Remove keyword association and delete keyword if not needed anymore
 *@route DELETE /api/v1/profile/keyword/:keyword_id
 *@access Private
 */
export const deleteKeyword = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { keyword_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      const association = await Profile_Keyword.findOne({
        where: { keyword_id, profile_id },
        transaction: t,
      });
      if (!association) {
        throw new Error('No such keyword in profile');
      }

      await association.destroy({ transaction: t });

      // are there other associations with this keyword?
      const leftoversCount = await Profile_Keyword.count({
        where: { keyword_id: association.keyword_id },
        transaction: t,
      });

      if (leftoversCount === 0) {
        await Keyword.destroy({
          where: { keyword_id: association.keyword_id },
          transaction: t,
        });
      }
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});
