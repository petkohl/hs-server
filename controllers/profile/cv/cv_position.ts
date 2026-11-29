import { sequelize } from 'database/models';
import { CV } from 'database/models/profile/cv/cv';
import { CV_Position } from 'database/models/profile/cv/cv_position';
import emptyStringsToNull from 'helpers/emptyStringToNull';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

/**
 *Create a cv entry
 *@route POST /api/v1/profile/cv/position
 *@access Private
 */
export const createCvPosition = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const {
    company,
    title,
    description,
    tasks,
    achievements,
    date_start,
    date_end,
  } = emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      const cv = await CV.scope('lookup').findOne({
        where: { cv_id },
        transaction: t,
      });

      const newCvPosition = await cv.createCv_position(
        {
          company,
          title,
          description,
          tasks,
          achievements,
          date_start,
          date_end,
        },
        {
          transaction: t,
        }
      );

      res
        .status(200)
        .json({ success: true, cv_position_id: newCvPosition.cv_position_id });
    });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Update a cv entry
 *@route PUT /api/v1/profile/cv/position/:cv_position_id
 *@access Private
 */
export const updateCvPosition = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_position_id } = req.params;
  const {
    company,
    title,
    description,
    tasks,
    achievements,
    date_start,
    date_end,
  } = emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      await CV_Position.update(
        {
          company,
          title,
          description,
          tasks,
          achievements,
          date_start,
          date_end,
        },
        {
          where: {
            cv_id, // make sure that only the logged in user can perform the update
            cv_position_id,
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
 *@route DELETE /api/v1/profile/cv/position/:cv_position_id
 *@access Private
 */
export const deleteCvPosition = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_position_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      await CV_Position.destroy({
        where: {
          cv_id,
          cv_position_id,
        },
        transaction: t,
      });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});
