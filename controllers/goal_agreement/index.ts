import { Company } from 'database/models/company';
import { Agoal } from 'database/models/goal_agreement/agoal';
import { GoalAgreementInstance } from 'database/models/goal_agreement/goal_agreement_instance';
import { GoalAgreementTemplate } from 'database/models/goal_agreement/goal_agreement_template';
import {
  RatingScaleType,
  TemplateStatus,
} from 'database/models/goal_agreement/goal_agreement_template';
import { OKRKeyResult } from 'database/models/goal_agreement/okr_key_result';
import { OKRObjective } from 'database/models/goal_agreement/okr_objective';
import { UserInstance } from 'database/models/goal_agreement/user_instance';
import { Notification } from 'database/models/notification';
import { User } from 'database/models/user';
import { Request, Response } from 'express';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';
import { GoalAgreementTemplateResolutionService } from '../../services/goalAgreementTemplateResolutionService';

// Get all templates for a company
export const getTemplates = asyncHandler(
  async (req: Request, res: Response) => {
    const { company_id } = req.params;

    const templates = await GoalAgreementTemplate.findAll({
      where: { company_id: parseInt(company_id) },
      include: [
        {
          model: Company,
          as: 'company',
          attributes: ['company_id', 'name'],
        },
        {
          model: GoalAgreementInstance,
          as: 'instances',
          attributes: ['instance_id'],
          include: [
            {
              model: UserInstance,
              as: 'userInstances',
              attributes: ['user_instance_id'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    // Add user count for each template
    const templatesWithUserCount = templates.map((template) => {
      const userCount =
        template.instances?.reduce((total, instance) => {
          return total + (instance.userInstances?.length || 0);
        }, 0) || 0;

      return {
        ...template.toJSON(),
        userCount,
      };
    });

    res.json(templatesWithUserCount);
  }
);

// Get all templates (for HR to see all companies)
export const getAllTemplates = asyncHandler(
  async (req: Request, res: Response) => {
    const templates = await GoalAgreementTemplate.findAll({
      include: [
        {
          model: Company,
          as: 'company',
          attributes: ['company_id', 'name'],
        },
        {
          model: GoalAgreementInstance,
          as: 'instances',
          attributes: ['instance_id'],
          include: [
            {
              model: UserInstance,
              as: 'userInstances',
              attributes: ['user_instance_id'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    // Add user count for each template
    const templatesWithUserCount = templates.map((template) => {
      const userCount =
        template.instances?.reduce((total, instance) => {
          return total + (instance.userInstances?.length || 0);
        }, 0) || 0;

      return {
        ...template.toJSON(),
        userCount,
      };
    });

    res.json(templatesWithUserCount);
  }
);

// Get single template
export const getTemplate = asyncHandler(async (req: Request, res: Response) => {
  const { template_id } = req.params;

  const template = await GoalAgreementTemplate.findByPk(template_id, {
    include: [
      {
        model: Company,
        as: 'company',
        attributes: ['company_id', 'name'],
      },
      {
        model: GoalAgreementInstance,
        as: 'instances',
        attributes: ['instance_id'],
        include: [
          {
            model: UserInstance,
            as: 'userInstances',
            attributes: ['user_instance_id'],
          },
        ],
      },
    ],
  });

  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }

  // Add user count for the template
  const userCount =
    template.instances?.reduce((total, instance) => {
      return total + (instance.userInstances?.length || 0);
    }, 0) || 0;

  const templateWithUserCount = {
    ...template.toJSON(),
    userCount,
  };

  res.json(templateWithUserCount);
});

// Create template
export const createTemplate = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      title,
      year,
      start_date,
      end_date,
      development_goals,
      development_goals_text,
      rating_scale_type,
      company_id,
      max_goals,
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !year ||
      !start_date ||
      !end_date ||
      !rating_scale_type ||
      !company_id
    ) {
      return res.status(400).json({
        error:
          'Missing required fields: title, year, start_date, end_date, rating_scale_type, company_id',
      });
    }

    // Validate and convert max_goals to integer
    let maxGoalsValue: number;
    if (max_goals === '' || max_goals === null || max_goals === undefined) {
      maxGoalsValue = 0; // Default value
    } else {
      maxGoalsValue = parseInt(max_goals);
      if (isNaN(maxGoalsValue) || maxGoalsValue < 0) {
        return res.status(400).json({
          error: 'max_goals must be a valid non-negative integer',
        });
      }
    }

    // Validate company_id
    const companyId = parseInt(company_id);
    if (isNaN(companyId)) {
      return res.status(400).json({
        error: 'company_id must be a valid integer',
      });
    }

    // Validate rating_scale_type
    if (!Object.values(RatingScaleType).includes(rating_scale_type)) {
      return res.status(400).json({
        error: 'Invalid rating_scale_type',
      });
    }

    const template = await GoalAgreementTemplate.create({
      title,
      year: new Date(year),
      start_date: new Date(start_date),
      end_date: new Date(end_date),
      development_goals: development_goals || false,
      development_goals_text: development_goals_text || null,
      rating_scale_type,
      company_id: companyId,
      max_goals: maxGoalsValue,
    });

    res.status(201).json(template);
  }
);

// Update template
export const updateTemplate = asyncHandler(
  async (req: Request, res: Response) => {
    const { template_id } = req.params;

    const template = await GoalAgreementTemplate.findByPk(template_id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.status !== TemplateStatus.CONFIGURED) {
      return res
        .status(400)
        .json({ error: 'Only CONFIGURED templates can be updated' });
    }

    const updatedTemplate = await template.update(req.body);
    res.json(updatedTemplate);
  }
);

// Activate template (create instance and user instances)
export const activateTemplate = asyncHandler(
  async (req: Request, res: Response) => {
    const { template_id } = req.params;

    const template = await GoalAgreementTemplate.findByPk(template_id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.status !== TemplateStatus.CONFIGURED) {
      return res
        .status(400)
        .json({ error: 'Template is not in CONFIGURED status' });
    }

    // Get all users from the company
    const users = await User.findAll({
      where: { company_id: template.company_id },
      include: [{ model: Company, as: 'company' }],
    });

    if (users.length === 0) {
      return res.status(400).json({ error: 'No users found for this company' });
    }

    // Create instance
    const instance = await GoalAgreementInstance.create({
      template_id: template.template_id,
      company_id: template.company_id,
      title: template.title,
      year: template.year,
      start_date: template.start_date,
      end_date: template.end_date,
      development_goals: template.development_goals,
      development_goals_text: template.development_goals_text,
      max_goals: template.max_goals,
      rating_scale_type: template.rating_scale_type,
      status: 'ACTIVE',
      activated_at: new Date(),
    });

    // Create user instances for all users
    const userInstances = await Promise.all(
      users.map((user) =>
        UserInstance.create({
          user_id: user.user_id,
          instance_id: instance.instance_id,
          status: 'PENDING',
        })
      )
    );

    // Update template status
    await template.update({
      status: TemplateStatus.ACTIVATED,
      updated_at: new Date(),
    });

    // Notify all employees about the new goal agreement template
    const notifications = userInstances.map((userInstance) => ({
      user_id: userInstance.user_id,
      type: 'goal_agreement_template_available' as const,
      title: 'Neue Zielvereinbarung verfügbar',
      message: `Eine neue Zielvereinbarung für das Jahr ${template.year} ist jetzt verfügbar.`,
      target_role: 'employee' as const,
      data: {
        template_id: template.template_id,
        year: template.year,
        user_instance_id: userInstance.user_instance_id,
      },
    }));

    await Notification.bulkCreate(notifications);

    res.json({
      message: `Template activated successfully. Created ${userInstances.length} user instances.`,
      instance,
      userInstances: userInstances.length,
    });
  }
);

// Get resolved template for user (with inheritance and level support)
export const getResolvedTemplateForUser = asyncHandler(
  async (req: Request, res: Response) => {
    const { company_id, user_level } = req.params;
    
    if (!company_id || !user_level) {
      return res.status(400).json({
        error: 'Missing required parameters: company_id, user_level',
      });
    }
    
    const companyId = parseInt(company_id);
    const userLevel = parseInt(user_level);
    
    if (isNaN(companyId) || isNaN(userLevel)) {
      return res.status(400).json({
        error: 'Invalid parameters: company_id and user_level must be numbers',
      });
    }
    
    const resolved = await GoalAgreementTemplateResolutionService.resolveTemplateForUser(
      companyId,
      userLevel
    );
    
    if (!resolved) {
      return res.status(404).json({
        error: 'No template found for this company and level',
      });
    }
    
    res.json(resolved);
  }
);

// Get user's goal agreements
export const getUserGoalAgreements = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_id } = req.params;

    // Validate user_id
    const userId = parseInt(user_id as string);

    if (isNaN(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user_id parameter',
        errorCode: 'invalid_user_id',
      });
    }

    const userInstances = await UserInstance.findAll({
      where: { user_id: userId },
      include: [
        {
          model: GoalAgreementInstance,
          as: 'instance',
          include: [
            {
              model: GoalAgreementTemplate,
              as: 'template',
            },
          ],
        },
        {
          model: Agoal,
          as: 'goals',
        },
        {
          model: OKRObjective,
          as: 'okrObjectives',
          include: [
            {
              model: OKRKeyResult,
              as: 'key_results',
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json(userInstances);
  }
);

// Get single user instance with goals
export const getUserInstance = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;

    const userInstance = await UserInstance.findByPk(user_instance_id, {
      include: [
        {
          model: GoalAgreementInstance,
          as: 'instance',
          include: [
            {
              model: GoalAgreementTemplate,
              as: 'template',
            },
          ],
        },
        {
          model: Agoal,
          as: 'goals',
        },
      ],
    });

    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    res.json(userInstance);
  }
);

// Create goals for user instance
export const createGoals = asyncHandler(async (req: Request, res: Response) => {
  const { user_instance_id } = req.params;
  const { goals } = req.body;

  const userInstanceId = parseInt(user_instance_id);
  if (isNaN(userInstanceId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user_instance_id',
      errorCode: 'invalid_user_instance_id',
    });
  }

  // Get user instance with instance data to check max_goals
  const userInstance = await UserInstance.findByPk(userInstanceId, {
    include: [
      {
        model: GoalAgreementInstance,
        as: 'instance',
      },
    ],
  });

  if (!userInstance) {
    return res.status(404).json({
      success: false,
      message: 'User instance not found',
      errorCode: 'user_instance_not_found',
    });
  }

  // Check if user instance is in PENDING or IN_PROGRESS status
  if (
    userInstance.status !== 'PENDING' &&
    userInstance.status !== 'IN_PROGRESS'
  ) {
    return res.status(400).json({
      success: false,
      message: 'Cannot add goals to a completed instance',
      errorCode: 'invalid_instance_status',
    });
  }

  // Get current goal count
  const currentGoalCount = await Agoal.count({
    where: { user_instance_id: userInstanceId },
  });

  // Validate goals array
  if (!Array.isArray(goals)) {
    return res.status(400).json({
      success: false,
      message: 'Goals must be an array',
      errorCode: 'invalid_goals_format',
    });
  }

  // Check if adding these goals would exceed max_goals
  const maxGoals = userInstance.instance?.max_goals;
  if (maxGoals && currentGoalCount + goals.length > maxGoals) {
    return res.status(400).json({
      success: false,
      message: `Cannot add ${goals.length} goals. Current: ${currentGoalCount}, Max: ${maxGoals}`,
      errorCode: 'max_goals_exceeded',
      currentCount: currentGoalCount,
      maxGoals: maxGoals,
    });
  }

  // Validate each goal
  for (let i = 0; i < goals.length; i++) {
    const goal = goals[i];
    if (!goal.content || typeof goal.content !== 'string') {
      return res.status(400).json({
        success: false,
        message: `Goal ${i + 1}: content is required and must be a string`,
        errorCode: 'invalid_goal_content',
      });
    }
    if (
      !goal.weight ||
      typeof goal.weight !== 'number' ||
      goal.weight < 1 ||
      goal.weight > 100
    ) {
      return res.status(400).json({
        success: false,
        message: `Goal ${i + 1}: weight must be a number between 1 and 100`,
        errorCode: 'invalid_goal_weight',
      });
    }
  }

  try {
    // Create goals in database
    const createdGoals = [];
    for (let i = 0; i < goals.length; i++) {
      const goal = goals[i];
      const createdGoal = await Agoal.create({
        user_instance_id: userInstanceId,
        content: goal.content,
        order_index: currentGoalCount + i + 1,
        weight: goal.weight,
        rating: goal.rating || null,
        rating_comment: goal.rating_comment || null,
        is_completed: false,
      });
      createdGoals.push(createdGoal);
    }

    // Update user instance status to IN_PROGRESS
    await UserInstance.update(
      { status: 'IN_PROGRESS' },
      { where: { user_instance_id: userInstanceId } }
    );

    res.json({
      success: true,
      message: 'Goals created successfully',
      goals: createdGoals,
    });
  } catch (error) {
    console.error('Error creating goals:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create goals',
      errorCode: 'database_error',
    });
  }
});

// Update goal
export const updateGoal = asyncHandler(async (req: Request, res: Response) => {
  const { agoal_id } = req.params;
  const updateData = req.body;

  const goal = await Agoal.findByPk(agoal_id);
  if (!goal) {
    return res.status(404).json({ error: 'Goal not found' });
  }

  // Validate update data
  if (
    updateData.weight &&
    (typeof updateData.weight !== 'number' ||
      updateData.weight < 1 ||
      updateData.weight > 100)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Weight must be a number between 1 and 100',
      errorCode: 'invalid_goal_weight',
    });
  }

  if (updateData.content && typeof updateData.content !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Content must be a string',
      errorCode: 'invalid_goal_content',
    });
  }

  await goal.update(updateData);

  res.json({
    success: true,
    message: 'Goal updated successfully',
    goal: goal,
  });
});

// Delete goal
export const deleteGoal = asyncHandler(async (req: Request, res: Response) => {
  const { agoal_id } = req.params;

  const goal = await Agoal.findByPk(agoal_id);
  if (!goal) {
    return res.status(404).json({
      success: false,
      message: 'Goal not found',
      errorCode: 'goal_not_found',
    });
  }

  // Store the user_instance_id and order_index before deleting
  const userInstanceId = goal.user_instance_id;
  const deletedOrderIndex = goal.order_index;

  await goal.destroy();

  // Update order_index for remaining goals in the same user instance
  // Decrease order_index by 1 for all goals with higher order_index
  await Agoal.update(
    { order_index: Agoal.sequelize.literal('order_index - 1') },
    {
      where: {
        user_instance_id: userInstanceId,
        order_index: { [Op.gt]: deletedOrderIndex },
      },
    }
  );

  res.json({
    success: true,
    message: 'Goal deleted successfully',
  });
});

// Complete user instance
export const completeUserInstance = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;

    const userInstance = await UserInstance.findByPk(user_instance_id);
    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    await userInstance.update({
      status: 'COMPLETED',
      completed_at: new Date(),
    });

    res.json({ message: 'User instance completed successfully' });
  }
);

// Confirm user instance (set confirmed_at)
export const confirmUserInstance = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;

    const userInstance = await UserInstance.findByPk(user_instance_id, {
      include: [
        {
          model: Agoal,
          as: 'goals',
        },
      ],
    });

    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    // Check if goals exist
    if (!userInstance.goals || userInstance.goals.length === 0) {
      return res.status(400).json({
        error: 'No goals found to confirm',
        errorCode: 'no_goals_to_confirm',
      });
    }

    // Calculate total weight
    const totalWeight = userInstance.goals.reduce(
      (sum, goal) => sum + (goal.weight || 0),
      0
    );

    // Check if total weight is exactly 100%
    if (totalWeight !== 100) {
      return res.status(400).json({
        error: `Total weight must be exactly 100%, but is ${totalWeight}%`,
        errorCode: 'weight_not_100_percent',
        totalWeight,
      });
    }

    // Check if max goals exceeded (if max_goals is set)
    if (
      userInstance.instance?.max_goals &&
      userInstance.goals.length > userInstance.instance.max_goals
    ) {
      return res.status(400).json({
        error: `Too many goals. Maximum ${userInstance.instance.max_goals} allowed, but ${userInstance.goals.length} found`,
        errorCode: 'too_many_goals',
        currentGoals: userInstance.goals.length,
        maxGoals: userInstance.instance.max_goals,
      });
    }

    // Set confirmed_at and update status to IN_PROGRESS
    await userInstance.update({
      confirmed_at: new Date(),
      status: 'IN_PROGRESS',
    });

    res.json({
      success: true,
      message: 'Goals confirmed successfully',
      confirmed_at: userInstance.confirmed_at,
    });
  }
);

// Save interim review
export const saveInterimReview = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;
    const { goals } = req.body;

    const userInstance = await UserInstance.findByPk(user_instance_id, {
      include: [
        {
          model: Agoal,
          as: 'goals',
        },
      ],
    });

    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    // Check if goals exist
    if (!userInstance.goals || userInstance.goals.length === 0) {
      return res.status(400).json({
        error: 'No goals found for interim review',
        errorCode: 'no_goals_for_interim_review',
      });
    }

    // Update goals with interim review data
    for (const goalData of goals) {
      const goal = userInstance.goals.find(
        (g) => g.agoal_id === goalData.agoal_id
      );
      if (goal) {
        await goal.update({
          is_on_track: goalData.isOnTrack,
          interim_comment: goalData.interimComment || null,
        });
      }
    }

    // Set interim_review_at and update status to INTERIM_REVIEW
    await userInstance.update({
      interim_review_at: new Date(),
      status: 'INTERIM_REVIEW',
    });

    res.json({
      success: true,
      message: 'Interim review saved successfully',
      interim_review_at: userInstance.interim_review_at,
    });
  }
);

// Save final review
export const saveFinalReview = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;
    const { goals, completionType } = req.body;

    const userInstance = await UserInstance.findByPk(user_instance_id, {
      include: [
        {
          model: Agoal,
          as: 'goals',
        },
      ],
    });

    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    // Check if goals exist
    if (!userInstance.goals || userInstance.goals.length === 0) {
      return res.status(400).json({
        error: 'No goals found for final review',
        errorCode: 'no_goals_for_final_review',
      });
    }

    // Check if all goals have ratings
    const goalsWithoutRating = userInstance.goals.filter((goal) => {
      const goalData = goals.find((g: any) => g.agoal_id === goal.agoal_id);
      return (
        !goalData || goalData.rating === null || goalData.rating === undefined
      );
    });

    if (goalsWithoutRating.length > 0) {
      return res.status(400).json({
        error: 'All goals must have a rating',
        errorCode: 'missing_ratings',
        goalsWithoutRating: goalsWithoutRating.map((g) => g.agoal_id),
      });
    }

    // Update goals with final review data
    for (const goalData of goals) {
      const goal = userInstance.goals.find(
        (g) => g.agoal_id === goalData.agoal_id
      );
      if (goal) {
        await goal.update({
          rating: goalData.rating,
          rating_comment: goalData.ratingComment || null,
        });
      }
    }

    // Set completed_at and completion_type on user instance
    const updateData: any = {
      completed_at: new Date(),
      status: 'COMPLETED',
    };

    // If improvement plan was selected, also set pip_created_at
    if (completionType === 'improvement_plan') {
      updateData.pip_created_at = new Date();
    }

    await userInstance.update(updateData);

    // Notify HR/BP about completed goal agreement
    const employee = await User.findByPk(userInstance.user_id);
    if (employee && employee.manager_id) {
      const supervisor = await User.findByPk(employee.manager_id);
      if (supervisor) {
        await Notification.create({
          user_id: supervisor.user_id,
          type: 'goal_agreement_completed',
          title: 'Zielvereinbarung abgeschlossen',
          message: `${employee.first_name} ${employee.last_name} hat seine Zielvereinbarung abgeschlossen.`,
          target_role: 'hr',
          data: {
            employee_id: employee.user_id,
            employee_name: `${employee.first_name} ${employee.last_name}`,
            user_instance_id: userInstance.user_instance_id,
          },
        });
      }
    }

    res.json({
      success: true,
      message: 'Final review saved successfully',
      completed_at: userInstance.completed_at,
      completionType,
    });
  }
);

// Update development goals text
export const updateDevelopmentGoals = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;
    const { development_goals_text } = req.body;

    const userInstance = await UserInstance.findByPk(user_instance_id);
    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    // Update the development goals text
    await userInstance.update({
      development_goals_text,
      updated_at: new Date(),
    });

    res.json({
      success: true,
      message: 'Development goals updated successfully',
      development_goals_text: userInstance.development_goals_text,
    });
  }
);

// Start final review (transition from INTERIM_REVIEW to FINAL_REVIEW)
export const startFinalReview = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_instance_id } = req.params;

    const userInstance = await UserInstance.findByPk(user_instance_id);

    if (!userInstance) {
      return res.status(404).json({ error: 'User instance not found' });
    }

    // Check if user instance is in INTERIM_REVIEW status
    if (userInstance.status !== 'INTERIM_REVIEW') {
      return res.status(400).json({
        error: 'User instance must be in INTERIM_REVIEW status to start final review',
        errorCode: 'invalid_status_for_final_review',
        currentStatus: userInstance.status,
      });
    }

    // Update status to FINAL_REVIEW
    await userInstance.update({
      status: 'FINAL_REVIEW',
    });

    res.json({
      success: true,
      message: 'Final review started successfully',
      status: userInstance.status,
    });
  }
);

// Export rating scales controller
export { getRatingScale } from './ratingScales';
