import type { Request, Response } from 'express';

import { Op } from 'sequelize';

import { Avatar } from '../database/models/avatar';
import { Position } from '../database/models/position';
import { Profile } from '../database/models/profile/profile';
import { Profile_Skill } from '../database/models/profile/profile_skill';
import { Skill } from '../database/models/profile/skill';
import { SuccessionPlan } from '../database/models/succession_plan';
import { User } from '../database/models/user';

// Get succession plans for a position
export const getSuccessionPlans = async (req: Request, res: Response) => {
  try {
    const { position_id } = req.params;

    const plans = await SuccessionPlan.findAll({
      where: { position_id },
      include: [
        {
          model: User,
          as: 'candidate',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
          include: [
            {
              model: Profile,
              as: 'profile',
            },
            {
              model: Avatar,
              as: 'avatar',
            },
          ],
        },
        {
          model: User,
          as: 'createdBy',
          attributes: ['user_id', 'first_name', 'last_name'],
        },
      ],
      order: [['priority', 'ASC']],
    });

    res.json(plans);
  } catch (error) {
    console.error('Error fetching succession plans:', error);
    res.status(500).json({ error: 'Failed to fetch succession plans' });
  }
};

// Create succession plan
export const createSuccessionPlan = async (req: Request, res: Response) => {
  try {
    const { position_id, candidate_user_id, rationale, readiness, priority } =
      req.body;
    const created_by_user_id = req.user?.user_id;

    if (!created_by_user_id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const plan = await SuccessionPlan.create({
      position_id,
      candidate_user_id,
      rationale,
      readiness: readiness || 'READY_1_2_YEARS',
      priority: priority || 1,
      created_by_user_id,
    });

    const createdPlan = await SuccessionPlan.findByPk(plan.succession_plan_id, {
      include: [
        {
          model: User,
          as: 'candidate',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
          include: [
            {
              model: Avatar,
              as: 'avatar',
            },
          ],
        },
      ],
    });

    res.status(201).json(createdPlan);
  } catch (error) {
    console.error('Error creating succession plan:', error);
    res.status(500).json({ error: 'Failed to create succession plan' });
  }
};

// Update succession plan
export const updateSuccessionPlan = async (req: Request, res: Response) => {
  try {
    const { succession_plan_id } = req.params;
    const { rationale, readiness, priority } = req.body;

    const plan = await SuccessionPlan.findByPk(succession_plan_id);

    if (!plan) {
      return res.status(404).json({ error: 'Succession plan not found' });
    }

    await plan.update({
      rationale,
      readiness,
      priority,
    });

    const updatedPlan = await SuccessionPlan.findByPk(succession_plan_id, {
      include: [
        {
          model: User,
          as: 'candidate',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
          include: [
            {
              model: Avatar,
              as: 'avatar',
            },
          ],
        },
      ],
    });

    res.json(updatedPlan);
  } catch (error) {
    console.error('Error updating succession plan:', error);
    res.status(500).json({ error: 'Failed to update succession plan' });
  }
};

// Update priorities (bulk update for drag & drop)
export const updatePriorities = async (req: Request, res: Response) => {
  try {
    const { plans } = req.body; // Array of { succession_plan_id, priority }

    await Promise.all(
      plans.map((plan: { priority: number; succession_plan_id: number }) =>
        SuccessionPlan.update(
          { priority: plan.priority },
          { where: { succession_plan_id: plan.succession_plan_id } }
        )
      )
    );

    res.json({ message: 'Priorities updated successfully' });
  } catch (error) {
    console.error('Error updating priorities:', error);
    res.status(500).json({ error: 'Failed to update priorities' });
  }
};

// Delete succession plan
export const deleteSuccessionPlan = async (req: Request, res: Response) => {
  try {
    const { succession_plan_id } = req.params;

    const plan = await SuccessionPlan.findByPk(succession_plan_id);

    if (!plan) {
      return res.status(404).json({ error: 'Succession plan not found' });
    }

    await plan.destroy();

    res.json({ message: 'Succession plan deleted successfully' });
  } catch (error) {
    console.error('Error deleting succession plan:', error);
    res.status(500).json({ error: 'Failed to delete succession plan' });
  }
};

// Get succession plan counts for all positions
export const getSuccessionPlanCounts = async (req: Request, res: Response) => {
  try {
    const counts = await SuccessionPlan.findAll({
      attributes: ['position_id'],
      group: ['position_id'],
    });

    // Count manually
    const countsMap: Record<number, number> = {};
    for (const positionId of new Set(counts.map((c: any) => c.position_id))) {
      const count = await SuccessionPlan.count({
        where: { position_id: positionId },
      });
      countsMap[positionId] = count;
    }

    res.json(countsMap);
  } catch (error) {
    console.error('Error fetching succession plan counts:', error);
    res.status(500).json({ error: 'Failed to fetch succession plan counts' });
  }
};

// Search candidates (for autocomplete)
export const searchCandidates = async (req: Request, res: Response) => {
  try {
    const { query, skills } = req.query;

    // If both name and skills are provided, use OR logic
    // If only one is provided, search by that
    const hasNameQuery = query && typeof query === 'string' && query.length >= 2;
    const skillIds = skills && typeof skills === 'string' 
      ? skills.split(',').map(Number).filter(id => id > 0) 
      : [];
    const hasSkillsQuery = skillIds.length > 0;

    if (!hasNameQuery && !hasSkillsQuery) {
      return res.json([]);
    }

    let users: User[] = [];

    if (hasNameQuery && hasSkillsQuery) {
      // OR logic: Search by name OR by skills, then merge and deduplicate
      const [nameResults, skillResults] = await Promise.all([
        // Search by name
        User.findAll({
          where: {
            [Op.or]: [
              { first_name: { [Op.iLike]: `%${query}%` } },
              { last_name: { [Op.iLike]: `%${query}%` } },
            ],
          },
          include: [
            { model: Profile, as: 'profile' },
            { model: Avatar, as: 'avatar' },
          ],
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
          limit: 50,
        }),
        // Search by skills
        User.findAll({
          include: [
            {
              model: Profile,
              as: 'profile',
              required: true,
              include: [
                {
                  model: Skill,
                  as: 'skills',
                  through: { attributes: [] },
                  where: { skill_id: { [Op.in]: skillIds } },
                },
              ],
            },
            { model: Avatar, as: 'avatar' },
          ],
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
          limit: 50,
        }),
      ]);

      // Merge and deduplicate by user_id
      const userMap = new Map();
      [...nameResults, ...skillResults].forEach(user => {
        userMap.set(user.user_id, user);
      });
      users = Array.from(userMap.values());
    } else if (hasNameQuery) {
      // Only name search
      users = await User.findAll({
        where: {
          [Op.or]: [
            { first_name: { [Op.iLike]: `%${query}%` } },
            { last_name: { [Op.iLike]: `%${query}%` } },
          ],
        },
        include: [
          { model: Profile, as: 'profile' },
          { model: Avatar, as: 'avatar' },
        ],
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        limit: 50,
      });
    } else if (hasSkillsQuery) {
      // Only skills search
      users = await User.findAll({
        include: [
          {
            model: Profile,
            as: 'profile',
            required: true,
            include: [
              {
                model: Skill,
                as: 'skills',
                through: { attributes: [] },
                where: { skill_id: { [Op.in]: skillIds } },
              },
            ],
          },
          { model: Avatar, as: 'avatar' },
        ],
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        limit: 50,
      });
    }

    res.json(users);
  } catch (error) {
    console.error('Error searching candidates:', error);
    res.status(500).json({ error: 'Failed to search candidates' });
  }
};
