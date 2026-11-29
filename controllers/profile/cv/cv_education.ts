import { CV } from 'database/models/profile/cv/cv';
import { CV_Education } from 'database/models/profile/cv/cv_education';

import { sequelize } from '../../../database/models';
import emptyStringsToNull from '../../../helpers/emptyStringToNull';
import asyncHandler from '../../../middleware/async';
import ErrorResponse from '../../../utils/errorResponse';

/**
 *Create a cv entry
 *@route POST /api/v1/profile/cv/education
 *@access Private
 */
export const createCvEducation = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const {
    institution,
    title,
    degree,
    grade,
    description,
    date_start,
    date_end,
  } = emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      const cv = await CV.scope('lookup').findOne({
        where: { cv_id },
        transaction: t,
      });

      const newCvEducation = await cv.createCv_education(
        {
          institution,
          title,
          degree,
          grade,
          description,
          date_start,
          date_end,
        },
        {
          transaction: t,
        }
      );

      res.status(200).json({
        success: true,
        cv_education_id: newCvEducation.cv_education_id,
      });
    });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Update a cv entry
 *@route PUT /api/v1/profile/cv/education/:cv_education_id
 *@access Private
 */
export const updateCvEducation = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_education_id } = req.params;
  const {
    institution,
    title,
    degree,
    grade,
    description,
    date_start,
    date_end,
  } = emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      await CV_Education.update(
        {
          institution,
          title,
          degree,
          grade,
          description,
          date_start,
          date_end,
        },
        {
          where: {
            cv_id, // make sure that only the logged in user can perform the update
            cv_education_id,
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
 *@route DELETE /api/v1/profile/cv/education/:cv_education_id
 *@access Private
 */
export const deleteCvEducation = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_education_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      await CV_Education.destroy({
        where: {
          cv_id,
          cv_education_id,
        },
        transaction: t,
      });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});
