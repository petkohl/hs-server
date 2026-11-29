import { CV } from 'database/models/profile/cv/cv';
import { CV_Life } from 'database/models/profile/cv/cv_life';

import { sequelize } from '../../../database/models';
import emptyStringsToNull from '../../../helpers/emptyStringToNull';
import asyncHandler from '../../../middleware/async';
import ErrorResponse from '../../../utils/errorResponse';

/**
 *Create a cv entry
 *@route POST /api/v1/profile/cv/life
 *@access Private
 */
export const createCvLife = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { title, description, date_start, date_end } = emptyStringsToNull(
    req.body
  );

  try {
    await sequelize.transaction(async (t) => {
      const cv = await CV.scope('lookup').findOne({
        where: { cv_id },
        transaction: t,
      });

      const newCvLife = await cv.createCv_life(
        {
          title,
          description,
          date_start,
          date_end,
        },
        {
          transaction: t,
        }
      );

      res.status(200).json({ success: true, cv_life_id: newCvLife.cv_life_id });
    });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Update a cv entry
 *@route PUT /api/v1/profile/cv/life/:cv_life_id
 *@access Private
 */
export const updateCvLife = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_life_id } = req.params;
  const { title, description, date_start, date_end } = emptyStringsToNull(
    req.body
  );

  try {
    await sequelize.transaction(async (t) => {
      await CV_Life.update(
        {
          title,
          description,
          date_start,
          date_end,
        },
        {
          where: {
            cv_id, // make sure that only the logged in user can perform the update
            cv_life_id,
          },
          transaction: t,
        }
      );
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Delete a CV entry
 *@route DELETE /api/v1/profile/cv/life/:cv_life_id
 *@access Private
 */
export const deleteCvLife = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_life_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      await CV_Life.destroy({
        where: {
          cv_id,
          cv_life_id,
        },
        transaction: t,
      });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});
