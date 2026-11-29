import { CV_Position } from 'database/models/profile/cv/cv_position';
import { CV_Project } from 'database/models/profile/cv/cv_project';

import { sequelize } from '../../../database/models';
import emptyStringsToNull from '../../../helpers/emptyStringToNull';
import asyncHandler from '../../../middleware/async';
import ErrorResponse from '../../../utils/errorResponse';

/**
 *Create a cv entry
 *@route POST /api/v1/profile/cv/project/:cv_position_id
 *@access Private
 */
export const createCvProject = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_position_id } = req.params;
  const { title, description, tasks, achievements, date_start, date_end } =
    emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      const cv_position = await CV_Position.scope('lookup').findOne({
        where: { cv_id, cv_position_id },
        transaction: t,
      });

      const newCvProject = await cv_position.createCv_project(
        {
          cv_id,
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
        .json({ success: true, cv_project_id: newCvProject.cv_project_id });
    });
  } catch (error) {
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

/**
 *Update a cv entry
 *@route PUT /api/v1/profile/cv/project/:cv_project_id
 *@access Private
 */
export const updateCvProject = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_project_id } = req.params;
  const { title, description, tasks, achievements, date_start, date_end } =
    emptyStringsToNull(req.body);

  try {
    await sequelize.transaction(async (t) => {
      await CV_Project.update(
        {
          cv_id,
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
            cv_project_id,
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
 *@route DELETE /api/v1/profile/cv/project/:cv_project_id
 *@access Private
 */
export const deleteCvProject = asyncHandler(async (req, res, next) => {
  const { cv_id } = req.user.profile.cv;
  const { cv_project_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      await CV_Project.destroy({
        where: {
          cv_id,
          cv_project_id,
        },
        transaction: t,
      });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});
