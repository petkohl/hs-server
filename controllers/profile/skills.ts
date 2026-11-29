import { sequelize } from 'database/models';
import { Profile } from 'database/models/profile/profile';
import { Profile_Skill } from 'database/models/profile/profile_skill.ts';
import { Skill } from 'database/models/profile/skill.ts';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';
import { invalidateMatchedJobsCache } from 'controllers/recruiting/job_posting_matching';

/**
 *Get all skills
 *@route GET /api/v1/profile/skills
 *@access Private
 */
export const getSkills = asyncHandler(async (req, res, next) => {
  let profile_id = parseInt(req.params.profile_id);
  if (!profile_id) profile_id = req.user.profile.profile_id; // default to own profile

  try {
    const skills = await Skill.findAll({
      include: [
        {
          model: Profile_Skill,
          where: {
            profile_id,
          },
          attributes: [],
        },
      ],
      attributes: ['skill_id', 'title'],
      order: [['profile_skills', 'created_at', 'ASC']],
      // order: [[Profile_Skill, 'created_at', 'ASC']],
    });

    res.status(200).json(skills);
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'generic_error'));
  }
});

/**
 * Get all available skills
 * @route GET /api/v1/profile/skills/all
 * @access Private
 */
export const getAllSkills = asyncHandler(async (req, res, next) => {
  try {
    const skills = await Skill.findAll({
      attributes: ['skill_id', 'title'],
      order: [['title', 'ASC']],
    });

    res.status(200).json(skills);
  } catch (error) {
    return next(new ErrorResponse(error, 400, 'generic_error'));
  }
});

/**
 *Create or associate skill
 *@route POST /api/v1/profile/skill
 *@access Private
 */
export const setSkill = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { title } = req.body;

  try {
    await sequelize.transaction(async (t) => {
      const profile = await Profile.scope('lookup').findOne({
        where: { profile_id },
        transaction: t,
      });

      const skill = await Skill.findOrCreate({
        where: { title },
        transaction: t,
      });

      const action = await Profile_Skill.findOrCreate({
        where: {
          profile_id: profile.profile_id,
          skill_id: skill[0].skill_id,
        },
        transaction: t,
      });
      if (action[1] === false) {
        return next(
          new ErrorResponse(
            'Skill already assigned',
            400,
            'skill_already_assigned'
          )
        );
      }

      res.status(200).json({ success: true, action });
    });
    
    // Invalidate matched jobs cache when user adds a skill
    invalidateMatchedJobsCache(req.user.user_id).catch(console.error);
  } catch (error) {
    console.log(error.message);
  }
});

/**
 *Remove skill association and delete skill if not needed anymore
 *@route DELETE /api/v1/profile/skill/:skill_id
 *@access Private
 */
export const deleteSkill = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { skill_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      const association = await Profile_Skill.findOne({
        where: { skill_id, profile_id },
        transaction: t,
      });
      if (!association) {
        throw new Error('No such skill in profile');
      }

      await association.destroy({ transaction: t });

      // are there other associations with this skill?
      const leftoversCount = await Profile_Skill.count({
        where: { skill_id: association.skill_id },
        transaction: t,
      });

      if (leftoversCount === 0) {
        await Skill.destroy({
          where: { skill_id: association.skill_id },
          transaction: t,
        });
      }
    });
    
    // Invalidate matched jobs cache when user removes a skill
    invalidateMatchedJobsCache(req.user.user_id).catch(console.error);
    
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse(error, 400));
  }
});
