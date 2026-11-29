import { NextFunction, Request, Response } from 'express';
import { Op } from 'sequelize';

import { OKRInvitation } from '../../database/models/goal_agreement/okr_invitation';
import {
  OKRKeyResult,
  OKRKeyResultType,
} from '../../database/models/goal_agreement/okr_key_result';
import {
  OKRObjective,
  OKRObjectiveStatus,
} from '../../database/models/goal_agreement/okr_objective';
import { UserInstance } from '../../database/models/goal_agreement/user_instance';
import { User } from '../../database/models/user';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

// @desc    Get all objectives for a user instance
// @route   GET /api/v1/okr/objectives/:user_instance_id
// @access  Private
export const getObjectives = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { user_instance_id } = req.params;

    const objectives = await OKRObjective.findAll({
      where: { user_instance_id: parseInt(user_instance_id) },
      include: [
        {
          model: OKRKeyResult,
          as: 'key_results',
          include: [
            {
              model: User,
              as: 'responsibleUser',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
          ],
          order: [['order_index', 'ASC']],
        },
        {
          model: OKRInvitation,
          as: 'invitations',
          include: [
            {
              model: User,
              as: 'invitedUser',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
            {
              model: User,
              as: 'invitedBy',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
          ],
        },
      ],
      order: [['order_index', 'ASC']],
    });

    res.status(200).json({
      success: true,
      count: objectives.length,
      data: objectives,
    });
  }
);

// @desc    Get single objective with key results
// @route   GET /api/v1/okr/objectives/detail/:objective_id
// @access  Private
export const getObjective = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;

    const objective = await OKRObjective.findByPk(objective_id, {
      include: [
        {
          model: OKRKeyResult,
          as: 'key_results',
          order: [['order_index', 'ASC']],
        },
        {
          model: OKRInvitation,
          as: 'invitations',
          include: [
            {
              model: User,
              as: 'invitedUser',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
            {
              model: User,
              as: 'invitedBy',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
          ],
        },
      ],
    });

    if (!objective) {
      return next(
        new ErrorResponse(`Objective not found with id of ${objective_id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: objective,
    });
  }
);

// @desc    Create new objective
// @route   POST /api/v1/okr/objectives/:user_instance_id
// @access  Private
export const createObjective = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { user_instance_id } = req.params;
    const {
      title,
      description,
      key_results = [],
      company_objective_ids = [],
    } = req.body;

    // Validate user instance exists and belongs to user's company
    const userInstance = await UserInstance.findByPk(user_instance_id, {
      include: ['instance'],
    });

    if (!userInstance) {
      return next(
        new ErrorResponse(
          `User instance not found with id of ${user_instance_id}`,
          404
        )
      );
    }

    // Check if user instance uses OKR rating scale
    if (userInstance.instance?.rating_scale_type !== 'OKR') {
      return next(
        new ErrorResponse('User instance must use OKR rating scale', 400)
      );
    }

    // Check max objectives limit
    if (userInstance.instance?.max_goals) {
      const currentObjectivesCount = await OKRObjective.count({
        where: { user_instance_id: parseInt(user_instance_id) },
      });

      if (currentObjectivesCount >= userInstance.instance.max_goals) {
        return next(
          new ErrorResponse(
            `Maximum number of objectives reached (${currentObjectivesCount}/${userInstance.instance.max_goals}). Please delete an objective before adding a new one.`,
            400,
            'max_objectives_exceeded'
          )
        );
      }
    }

    // Get next order index
    const lastObjective = await OKRObjective.findOne({
      where: { user_instance_id: parseInt(user_instance_id) },
      order: [['order_index', 'DESC']],
    });
    const nextOrderIndex = lastObjective ? lastObjective.order_index + 1 : 1;

    // Create objective
    const objective = await OKRObjective.create({
      user_id: req.user!.user_id,
      user_instance_id: parseInt(user_instance_id),
      title,
      description,
      order_index: nextOrderIndex,
      status: OKRObjectiveStatus.DRAFT,
      company_objective_ids: company_objective_ids,
    });

    // Create key results if provided
    if (key_results.length > 0) {
      const keyResultsData = key_results.map((kr: any, index: number) => ({
        objective_id: objective.objective_id,
        title: kr.title,
        description: kr.description,
        measurement_type: kr.measurement_type || OKRKeyResultType.COUNT,
        target_value: kr.target_value,
        current_value: kr.current_value || 0,
        measurement_unit: kr.measurement_unit,
        order_index: index + 1,
        is_stretch_goal: kr.is_stretch_goal || false,
      }));

      await OKRKeyResult.bulkCreate(keyResultsData);
    }

    // Reload objective with key results and invitations
    const createdObjective = await OKRObjective.findByPk(
      objective.objective_id,
      {
        include: [
          {
            model: OKRKeyResult,
            as: 'key_results',
            order: [['order_index', 'ASC']],
          },
          {
            model: OKRInvitation,
            as: 'invitations',
            include: [
              {
                model: User,
                as: 'invitedUser',
                attributes: ['user_id', 'first_name', 'last_name', 'email'],
              },
              {
                model: User,
                as: 'invitedBy',
                attributes: ['user_id', 'first_name', 'last_name', 'email'],
              },
            ],
          },
        ],
      }
    );

    res.status(201).json({
      success: true,
      data: createdObjective,
      message: 'Objective created successfully',
    });
  }
);

// @desc    Update objective
// @route   PUT /api/v1/okr/objectives/:objective_id
// @access  Private
export const updateObjective = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;
    const { title, description, status, key_results, company_objective_ids } =
      req.body;

    const objective = await OKRObjective.findByPk(objective_id, {
      include: [
        {
          model: OKRKeyResult,
          as: 'key_results',
        },
      ],
    });

    if (!objective) {
      return next(
        new ErrorResponse(`Objective not found with id of ${objective_id}`, 404)
      );
    }

    // Check if user owns this objective
    if (objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse('Not authorized to update this objective', 403)
      );
    }

    // Start transaction to update both objective and key results
    const transaction = await OKRObjective.sequelize!.transaction();

    try {
      // Update the objective
      await objective.update(
        {
          title,
          description,
          status,
          company_objective_ids: company_objective_ids,
          updated_at: new Date(),
        },
        { transaction }
      );

      // Update key results if provided
      if (key_results && Array.isArray(key_results)) {
        // Get current key results
        const currentKeyResults = objective.key_results || [];
        const currentKeyResultIds = currentKeyResults.map(
          (kr) => kr.key_result_id
        );
        const newKeyResultIds = key_results
          .filter((kr: any) => kr.key_result_id)
          .map((kr: any) => kr.key_result_id);

        // Delete key results that are no longer in the array
        const keyResultsToDelete = currentKeyResultIds.filter(
          (id) => !newKeyResultIds.includes(id)
        );
        if (keyResultsToDelete.length > 0) {
          await OKRKeyResult.destroy({
            where: {
              key_result_id: {
                [Op.in]: keyResultsToDelete,
              },
            },
            transaction,
          });
        }

        // Update or create key results
        for (let i = 0; i < key_results.length; i++) {
          const keyResultData = key_results[i];

          if (keyResultData.key_result_id) {
            // Update existing key result
            const existingKeyResult = await OKRKeyResult.findByPk(
              keyResultData.key_result_id,
              { transaction }
            );
            if (existingKeyResult) {
              await existingKeyResult.update(
                {
                  title: keyResultData.title,
                  description: keyResultData.description || '',
                  measurement_type: keyResultData.measurement_type,
                  target_value: keyResultData.target_value,
                  current_value: keyResultData.current_value,
                  measurement_unit: keyResultData.measurement_unit || '',
                  is_stretch_goal: keyResultData.is_stretch_goal || false,
                  order_index: i,
                  updated_at: new Date(),
                },
                { transaction }
              );
            }
          } else {
            // Create new key result
            await OKRKeyResult.create(
              {
                objective_id: objective.objective_id,
                title: keyResultData.title,
                description: keyResultData.description || '',
                measurement_type: keyResultData.measurement_type,
                target_value: keyResultData.target_value,
                current_value: keyResultData.current_value,
                measurement_unit: keyResultData.measurement_unit || '',
                is_stretch_goal: keyResultData.is_stretch_goal || false,
                order_index: i,
                created_at: new Date(),
                updated_at: new Date(),
              },
              { transaction }
            );
          }
        }
      }

      await transaction.commit();

      // Get updated objective with key results and invitations
      const updatedObjective = await OKRObjective.findByPk(objective_id, {
        include: [
          {
            model: OKRKeyResult,
            as: 'key_results',
            order: [['order_index', 'ASC']],
          },
          {
            model: OKRInvitation,
            as: 'invitations',
            include: [
              {
                model: User,
                as: 'invitedUser',
                attributes: ['user_id', 'first_name', 'last_name', 'email'],
              },
              {
                model: User,
                as: 'invitedBy',
                attributes: ['user_id', 'first_name', 'last_name', 'email'],
              },
            ],
          },
        ],
      });

      res.status(200).json({
        success: true,
        data: updatedObjective,
        message: 'Objective and key results updated successfully',
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
);

// @desc    Delete objective
// @route   DELETE /api/v1/okr/objectives/:objective_id
// @access  Private
export const deleteObjective = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;

    const objective = await OKRObjective.findByPk(objective_id);

    if (!objective) {
      return next(
        new ErrorResponse(`Objective not found with id of ${objective_id}`, 404)
      );
    }

    // Check if user owns this objective
    if (objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse('Not authorized to delete this objective', 403)
      );
    }

    // Delete all key results first
    await OKRKeyResult.destroy({
      where: { objective_id: objective.objective_id },
    });

    // Delete objective
    await objective.destroy();

    res.status(200).json({
      success: true,
      message: 'Objective deleted successfully',
    });
  }
);

// @desc    Reorder objectives
// @route   POST /api/v1/okr/objectives/:user_instance_id/reorder
// @access  Private
export const reorderObjectives = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { user_instance_id } = req.params;
    const { objective_orders } = req.body; // Array of { objective_id, order_index }

    if (!Array.isArray(objective_orders)) {
      return next(new ErrorResponse('objective_orders must be an array', 400));
    }

    // Update order indices
    for (const order of objective_orders) {
      await OKRObjective.update(
        { order_index: order.order_index },
        {
          where: {
            objective_id: order.objective_id,
            user_instance_id: parseInt(user_instance_id),
            user_id: req.user!.user_id, // Security check
          },
        }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Objectives reordered successfully',
    });
  }
);

// @desc    Calculate objective score
// @route   POST /api/v1/okr/objectives/:objective_id/calculate-score
// @access  Private
export const calculateObjectiveScore = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;

    const objective = await OKRObjective.findByPk(objective_id);

    if (!objective) {
      return next(
        new ErrorResponse(`Objective not found with id of ${objective_id}`, 404)
      );
    }

    // Check if user owns this objective
    if (objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse(
          'Not authorized to calculate score for this objective',
          403
        )
      );
    }

    const score = await objective.calculateObjectiveScore();

    res.status(200).json({
      success: true,
      data: {
        objective_id: objective.objective_id,
        objective_score: score,
        score_description: score
          ? OKRObjective.getObjectiveScoreDescription(score)
          : null,
        is_successful: score
          ? OKRObjective.isObjectiveSuccessful(score)
          : false,
      },
      message: 'Objective score calculated successfully',
    });
  }
);

// @desc    Confirm all objectives for a user instance (set from DRAFT to ACTIVE)
// @route   PUT /api/v1/okr/objectives/confirm/:user_instance_id
// @access  Private
export const confirmObjectives = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { user_instance_id } = req.params;

    // Validate user instance exists and belongs to user's company
    const userInstance = await UserInstance.findByPk(user_instance_id, {
      include: ['instance'],
    });

    if (!userInstance) {
      return next(
        new ErrorResponse(
          `User instance not found with id of ${user_instance_id}`,
          404
        )
      );
    }

    // Check if user instance uses OKR rating scale
    if (userInstance.instance?.rating_scale_type !== 'OKR') {
      return next(
        new ErrorResponse('User instance must use OKR rating scale', 400)
      );
    }

    // Check if user owns this user instance
    if (userInstance.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse(
          'Not authorized to confirm objectives for this user instance',
          403
        )
      );
    }

    // Update all DRAFT objectives to ACTIVE
    const [updatedCount] = await OKRObjective.update(
      { status: OKRObjectiveStatus.ACTIVE },
      {
        where: {
          user_instance_id: parseInt(user_instance_id),
          status: OKRObjectiveStatus.DRAFT,
        },
      }
    );

    // Update user instance status from PENDING to IN_PROGRESS if objectives were confirmed
    if (updatedCount > 0 && userInstance.status === 'PENDING') {
      await userInstance.update({
        status: 'IN_PROGRESS',
        updated_at: new Date(),
      });
    }

    // Get updated objectives
    const objectives = await OKRObjective.findAll({
      where: { user_instance_id: parseInt(user_instance_id) },
      include: [
        {
          model: OKRKeyResult,
          as: 'key_results',
          order: [['order_index', 'ASC']],
        },
        {
          model: OKRInvitation,
          as: 'invitations',
          include: [
            {
              model: User,
              as: 'invitedUser',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
            {
              model: User,
              as: 'invitedBy',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
          ],
        },
      ],
      order: [['order_index', 'ASC']],
    });

    res.status(200).json({
      success: true,
      data: objectives,
      message: `${updatedCount} objectives confirmed and activated successfully`,
      updatedCount,
    });
  }
);

// @desc    Get objectives where user is invited to contribute key results
// @route   GET /api/v1/okr/objectives/invited/:user_id
// @access  Private
export const getInvitedObjectives = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { user_id } = req.params;

    // Get all invitations for this user (PENDING, KEY_RESULT_CREATED, ACCEPTED)
    const invitations = await OKRInvitation.findAll({
      where: {
        invited_user_id: parseInt(user_id),
        status: ['PENDING', 'KEY_RESULT_CREATED', 'ACCEPTED'],
      },
      include: [
        {
          model: OKRObjective,
          as: 'objective',
          required: true, // Only return invitations where objective exists
          include: [
            {
              model: OKRKeyResult,
              as: 'key_results',
              where: {
                responsible_user_id: parseInt(user_id), // Only show key results created by this user
              },
              required: false,
              include: [
                {
                  model: User,
                  as: 'responsibleUser',
                  attributes: ['user_id', 'first_name', 'last_name', 'email'],
                },
              ],
              order: [['order_index', 'ASC']],
            },
            {
              model: User,
              as: 'user',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
          ],
        },
        {
          model: User,
          as: 'invitedBy',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    console.log(
      `Found ${invitations.length} invitations (PENDING/ACCEPTED) for user ${user_id}`
    );

    // Transform the data to include invitation information
    // Filter out invitations where objective is null or undefined
    const invitedObjectives = invitations
      .filter((invitation) => invitation.objective)
      .map((invitation) => ({
        ...invitation.objective.toJSON(),
        invitation: {
          invitation_id: invitation.invitation_id,
          message: invitation.message,
          created_at: invitation.created_at,
          invitedBy: invitation.invitedBy,
        },
      }));

    res.status(200).json({
      success: true,
      count: invitedObjectives.length,
      data: invitedObjectives,
    });
  }
);

// @desc    Release objective (change status from DRAFT to ACTIVE)
// @route   PUT /api/v1/okr/objectives/:objective_id/release
// @access  Private
export const releaseObjective = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;
    const userId = req.user?.user_id;

    const objective = await OKRObjective.findByPk(parseInt(objective_id));

    if (!objective) {
      return next(
        new ErrorResponse('Objective nicht gefunden', 404, 'not_found')
      );
    }

    // Check if user is the owner
    if (objective.user_id !== userId) {
      return next(
        new ErrorResponse(
          'Nur der Ersteller kann das Objective freigeben',
          403,
          'forbidden'
        )
      );
    }

    // Check if objective is in DRAFT status
    if (objective.status !== OKRObjectiveStatus.DRAFT) {
      return next(
        new ErrorResponse(
          'Nur DRAFT Objectives können freigegeben werden',
          400,
          'invalid_status'
        )
      );
    }

    // Update status to ACTIVE
    await objective.update({ status: OKRObjectiveStatus.ACTIVE });

    res.status(200).json({
      success: true,
      data: objective,
    });
  }
);
