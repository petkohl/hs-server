import { Goal } from 'database/models/profile/goal';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

/**
 *Get all goals
 *@route GET /api/v1/profile/goals
 *@access HR
 */
export const getGoals = asyncHandler(async (req, res, next) => {
  let profile_id = parseInt(req.params.profile_id);
  if (!profile_id) profile_id = req.user.profile.profile_id; // default to own profile

  try {
    const goals = await Goal.findAll({
      where: {
        profile_id,
      },
    });

    res.status(200).json(goals);
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'generic_error'));
  }
});

/**
 *Create or associate goal
 *@route POST /api/v1/profile/goal
 *@access HR
 */
export const setGoal = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { title } = req.body;

  try {
    const new_goal = await Goal.findOrCreate({ where: { profile_id, title } });

    // false when goal already exists
    if (new_goal[1] === false)
      return next(new ErrorResponse('Goal already exists', 400, 'goal_exists'));
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'generic_error'));
  }
});

/**
 *Remove goal association and delete goal if not needed anymore
 *@route DELETE /api/v1/profile/goal/:goal_id
 *@access HR
 */
export const deleteGoal = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { goal_id } = req.params;

  try {
    await Goal.destroy({
      where: {
        goal_id,
        profile_id,
      },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'goal_not_found'));
  }
});
