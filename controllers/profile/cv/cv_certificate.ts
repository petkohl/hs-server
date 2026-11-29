import { sequelize } from 'database/models';
import { CV } from 'database/models/profile/cv/cv';
import { CV_Certificate } from 'database/models/profile/cv/cv_certificate';
import emptyStringsToNull from 'helpers/emptyStringToNull';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

/**
 *Create a cv entry
 *@route POST /api/v1/profile/cv/certificate
 *@access Private
 */
export const createCvCertificate = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { institution, title, description, date_start, date_end } =
    emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      const cv = await CV.scope('lookup').findOne({
        where: { cv_id },
        transaction: t,
      });

      const newCvCertificate = await cv.createCv_certificate(
        {
          institution,
          title,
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
        cv_certificate_id: newCvCertificate.cv_certificate_id,
      });
    });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Update a cv entry
 *@route PUT /api/v1/profile/cv/certificate/:cv_certificate_id
 *@access Private
 */
export const updateCvCertificate = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_certificate_id } = req.params;
  const { institution, title, description, date_start, date_end } =
    emptyStringsToNull(req.body);

  console.log('date_end: ', date_end);

  try {
    await sequelize.transaction(async (t) => {
      await CV_Certificate.update(
        {
          institution,
          title,
          description,
          date_start,
          date_end,
        },
        {
          where: {
            cv_id, // make sure that only the logged in user can perform the update
            cv_certificate_id,
          },
          transaction: t,
        }
      );
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Delete a CV entry
 *@route DELETE /api/v1/profile/cv/certificate/:cv_certificate_id
 *@access Private
 */
export const deleteCvCertificate = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_certificate_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      await CV_Certificate.destroy({
        where: {
          cv_id,
          cv_certificate_id,
        },
        transaction: t,
      });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});
