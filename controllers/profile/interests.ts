import { Interest } from 'database/models/profile/interest';
import { Profile } from 'database/models/profile/profile';
import { Profile_Interest } from 'database/models/profile/profile_interest';

import { sequelize } from '../../database/models';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 *Get all interests
 *@route GET /api/v1/profile/interests
 *@access Private
 */
export const getInterests = asyncHandler(async (req, res, next) => {
  let profile_id = parseInt(req.params.profile_id);
  if (!profile_id) profile_id = req.user.profile.profile_id; // default to own profile

  try {
    const interests = await Interest.findAll({
      include: [
        {
          model: Profile_Interest,
          where: { profile_id },
          attributes: [],
        },
      ],
      attributes: ['interest_id', 'title'],
      order: [[Profile_Interest, 'created_at', 'ASC']],
    });

    res.status(200).json(interests);
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'generic_error'));
  }
});

/**
 *Create or associate skill
 *@route POST /api/v1/profile/skill
 *@access Private
 */
export const setInterest = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { title } = req.body;

  try {
    await sequelize.transaction(async (t) => {
      const profile = await Profile.scope('lookup').findOne({
        where: { profile_id },
        transaction: t,
      });

      const interest = await Interest.findOrCreate({
        where: { title },
        transaction: t,
      });

      const action = await Profile_Interest.findOrCreate({
        where: {
          profile_id: profile.profile_id,
          interest_id: interest[0].interest_id,
        },
        transaction: t,
      });
      if (action[1] === false) {
        return next(
          new ErrorResponse(
            'Interest already assigned',
            400,
            'interest_already_assigned'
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
 *Remove interest association and delete interest if not needed anymore
 *@route DELETE /api/v1/profile/interest/:interest_id
 *@access Private
 */
export const deleteInterest = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { interest_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      const association = await Profile_Interest.findOne({
        where: { interest_id, profile_id },
        transaction: t,
      });
      if (!association) {
        throw new Error('No such interest in profile');
      }

      await association.destroy({ transaction: t });

      // are there other associations with this interest?
      const leftoversCount = await Profile_Interest.count({
        where: { interest_id: association.interest_id },
        transaction: t,
      });

      if (leftoversCount === 0) {
        await Interest.destroy({
          where: { interest_id: association.interest_id },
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
