import { NextFunction, Request, Response } from 'express';

import {
  OKRInvitation,
  OKRInvitationStatus,
} from '../../database/models/goal_agreement/okr_invitation';
import {
  OKRKeyResult,
  OKRKeyResultStatus,
  OKRKeyResultType,
} from '../../database/models/goal_agreement/okr_key_result';
import { OKRObjective } from '../../database/models/goal_agreement/okr_objective';
import { Notification } from '../../database/models/notification';
import { User } from '../../database/models/user';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

// Helper function to check if user can manage key results for an objective
const canManageKeyResults = async (
  userId: number,
  objectiveId: number
): Promise<boolean> => {
  const objective = await OKRObjective.findByPk(objectiveId);

  if (!objective) {
    console.log('Objective not found:', objectiveId);
    return false;
  }

  // Objective owner can always manage key results
  if (objective.user_id === userId) {
    console.log('User is objective owner:', userId, objectiveId);
    return true;
  }

  // Check if user is invited (accept PENDING, KEY_RESULT_CREATED, and ACCEPTED)
  const invitation = await OKRInvitation.findOne({
    where: {
      objective_id: objectiveId,
      invited_user_id: userId,
      status: [
        OKRInvitationStatus.PENDING,
        OKRInvitationStatus.KEY_RESULT_CREATED,
        OKRInvitationStatus.ACCEPTED,
      ],
    },
  });

  console.log('Invitation check:', {
    userId,
    objectiveId,
    invitation: invitation
      ? {
          id: invitation.invitation_id,
          status: invitation.status,
          invited_user_id: invitation.invited_user_id,
        }
      : null,
  });

  return !!invitation;
};

// @desc    Get all key results for an objective
// @route   GET /api/v1/okr/key-results/:objective_id
// @access  Private
export const getKeyResults = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;

    const keyResults = await OKRKeyResult.findAll({
      where: { objective_id: parseInt(objective_id) },
      include: [
        {
          model: User,
          as: 'responsibleUser',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
      order: [['order_index', 'ASC']],
    });

    res.status(200).json({
      success: true,
      count: keyResults.length,
      data: keyResults,
    });
  }
);

// @desc    Get single key result
// @route   GET /api/v1/okr/key-results/detail/:key_result_id
// @access  Private
export const getKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Check if user can access this key result (owner or invited user)
    const canAccess = await canManageKeyResults(
      req.user!.user_id,
      keyResult.objective_id
    );
    if (!canAccess) {
      return next(
        new ErrorResponse('Not authorized to access this key result', 403)
      );
    }

    res.status(200).json({
      success: true,
      data: keyResult,
    });
  }
);

// @desc    Create new key result
// @route   POST /api/v1/okr/key-results/:objective_id
// @access  Private
export const createKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;
    const {
      title,
      description,
      measurement_type,
      target_value,
      current_value,
      initial_value,
      measurement_unit,
      is_stretch_goal,
    } = req.body;

    // Validate objective exists
    const objective = await OKRObjective.findByPk(objective_id);

    if (!objective) {
      return next(
        new ErrorResponse(`Objective not found with id of ${objective_id}`, 404)
      );
    }

    // Check if user can manage key results for this objective
    const canManage = await canManageKeyResults(
      req.user!.user_id,
      parseInt(objective_id)
    );
    if (!canManage) {
      return next(
        new ErrorResponse(
          'Not authorized to create key results for this objective',
          403
        )
      );
    }

    // Get next order index
    const lastKeyResult = await OKRKeyResult.findOne({
      where: { objective_id: parseInt(objective_id) },
      order: [['order_index', 'DESC']],
    });
    const nextOrderIndex = lastKeyResult ? lastKeyResult.order_index + 1 : 1;

    // Set default values for initial_value and current_value
    const initialVal = initial_value !== undefined ? initial_value : 0;
    const currentVal = current_value !== undefined ? current_value : initialVal;

    // Create key result
    const keyResult = await OKRKeyResult.create({
      objective_id: parseInt(objective_id),
      title,
      description,
      measurement_type: measurement_type || OKRKeyResultType.COUNT,
      target_value,
      initial_value: initialVal,
      current_value: currentVal,
      measurement_unit,
      order_index: nextOrderIndex,
      is_stretch_goal: is_stretch_goal || false,
      // Set responsible_user_id to the creator if they are not the objective owner
      responsible_user_id:
        objective.user_id === req.user!.user_id ? null : req.user!.user_id,
      // New workflow: Start as DRAFT with PENDING approval
      status: OKRKeyResultStatus.DRAFT,
      approval_status: 'PENDING',
      created_by_user_id: req.user!.user_id,
    });

    // Calculate initial progress score
    if (keyResult.current_value !== undefined) {
      await keyResult.updateProgress(keyResult.current_value);
    }

    // Update invitation status to KEY_RESULT_CREATED if user is invited
    if (objective.user_id !== req.user!.user_id) {
      await OKRInvitation.update(
        { status: OKRInvitationStatus.KEY_RESULT_CREATED },
        {
          where: {
            objective_id: parseInt(objective_id),
            invited_user_id: req.user!.user_id,
            status: OKRInvitationStatus.PENDING,
          },
        }
      );
    }

    res.status(201).json({
      success: true,
      data: keyResult,
      message: 'Key result created successfully',
    });
  }
);

// @desc    Recalculate all key result progress scores
// @route   POST /api/v1/okr/key-results/recalculate-all
// @access  Private (Admin)
export const recalculateAllProgress = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const keyResults = await OKRKeyResult.findAll();

    let updated = 0;
    for (const kr of keyResults) {
      const progressScore = kr.calculateProgressScore(kr.current_value);
      await kr.update({ progress_score: progressScore }, { silent: true });
      updated++;
    }

    res.status(200).json({
      success: true,
      message: `${updated} Key Results neu berechnet`,
      count: updated,
    });
  }
);

// @desc    Update key result
// @route   PUT /api/v1/okr/key-results/:key_result_id
// @access  Private
export const updateKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;
    const {
      title,
      description,
      measurement_type,
      target_value,
      current_value,
      initial_value,
      measurement_unit,
      is_stretch_goal,
    } = req.body;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective', 'responsibleUser', 'createdBy'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Authorization is handled by middleware

    // Check if objective owner is editing someone else's key result
    const isObjectiveOwner = keyResult.objective.user_id === req.user!.user_id;
    const isCreator =
      keyResult.responsible_user_id === req.user!.user_id ||
      keyResult.created_by_user_id === req.user!.user_id;

    // Update key result
    await keyResult.update({
      title,
      description,
      measurement_type,
      target_value,
      initial_value,
      measurement_unit,
      is_stretch_goal,
      updated_at: new Date(),
    });

    // Update progress if current_value changed
    if (
      current_value !== undefined &&
      current_value !== keyResult.current_value
    ) {
      await keyResult.updateProgress(current_value);
    }

    // Send notification if objective owner edited a key result created by someone else
    if (isObjectiveOwner && !isCreator) {
      const creatorId =
        keyResult.responsible_user_id || keyResult.created_by_user_id;
      if (creatorId) {
        await Notification.create({
          user_id: creatorId,
          type: 'okr_key_result_edited',
          title: 'Key Result bearbeitet',
          message: `Ihr Key Result "${keyResult.title}" wurde vom Objective Owner bearbeitet`,
          data: {
            link: `/goal-agreement/${keyResult.objective.user_instance_id}`,
          },
          is_read: false,
          target_role: 'employee',
        });
      }
    }

    // Reload key result to get updated values
    const updatedKeyResult = await OKRKeyResult.findByPk(key_result_id);

    res.status(200).json({
      success: true,
      data: updatedKeyResult,
      message: 'Key result updated successfully',
    });
  }
);

// @desc    Update key result progress
// @route   POST /api/v1/okr/key-results/:key_result_id/progress
// @access  Private
export const updateKeyResultProgress = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;
    const { current_value } = req.body;

    if (current_value === undefined || current_value === null) {
      return next(new ErrorResponse('current_value is required', 400));
    }

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Authorization is handled by middleware

    // Check if the objective is ACTIVE (confirmed)
    if (keyResult.objective.status !== 'ACTIVE') {
      return next(
        new ErrorResponse(
          'Progress can only be updated when the objective is confirmed (ACTIVE)',
          400,
          'progress_update_not_allowed'
        )
      );
    }

    // Update progress
    await keyResult.updateProgress(current_value);

    // Reload key result to get updated values
    const updatedKeyResult = await OKRKeyResult.findByPk(key_result_id);

    res.status(200).json({
      success: true,
      data: updatedKeyResult,
      message: 'Key result progress updated successfully',
    });
  }
);

// @desc    Delete key result
// @route   DELETE /api/v1/okr/key-results/:key_result_id
// @access  Private
export const deleteKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective', 'responsibleUser', 'createdBy'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Authorization is handled by middleware

    // Check if objective owner is deleting someone else's key result
    const isObjectiveOwner = keyResult.objective.user_id === req.user!.user_id;
    const isCreator =
      keyResult.responsible_user_id === req.user!.user_id ||
      keyResult.created_by_user_id === req.user!.user_id;
    const keyResultTitle = keyResult.title;
    const userInstanceId = keyResult.objective.user_instance_id;

    // Send notification if objective owner deleted a key result created by someone else
    if (isObjectiveOwner && !isCreator) {
      const creatorId =
        keyResult.responsible_user_id || keyResult.created_by_user_id;
      if (creatorId) {
        await Notification.create({
          user_id: creatorId,
          type: 'okr_key_result_deleted',
          title: 'Key Result gelöscht',
          message: `Ihr Key Result "${keyResultTitle}" wurde vom Objective Owner gelöscht`,
          data: { link: `/goal-agreement/${userInstanceId}` },
          is_read: false,
          target_role: 'employee',
        });
      }
    }

    await keyResult.destroy();

    // If this was created by an invited user, check if they have any remaining key results
    // If not, reset invitation status back to PENDING
    if (
      keyResult.responsible_user_id &&
      keyResult.objective.user_id !== keyResult.responsible_user_id
    ) {
      const remainingKeyResults = await OKRKeyResult.count({
        where: {
          objective_id: keyResult.objective_id,
          responsible_user_id: keyResult.responsible_user_id,
        },
      });

      if (remainingKeyResults === 0) {
        // Reset invitation status back to PENDING
        await OKRInvitation.update(
          { status: OKRInvitationStatus.PENDING },
          {
            where: {
              objective_id: keyResult.objective_id,
              invited_user_id: keyResult.responsible_user_id,
              status: OKRInvitationStatus.KEY_RESULT_CREATED,
            },
          }
        );
      }
    }

    // Recalculate objective score
    await keyResult.objective.calculateObjectiveScore();

    res.status(200).json({
      success: true,
      message: 'Key result deleted successfully',
    });
  }
);

// @desc    Reorder key results
// @route   POST /api/v1/okr/key-results/:objective_id/reorder
// @access  Private
export const reorderKeyResults = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { objective_id } = req.params;
    const { key_result_orders } = req.body; // Array of { key_result_id, order_index }

    if (!Array.isArray(key_result_orders)) {
      return next(new ErrorResponse('key_result_orders must be an array', 400));
    }

    // Validate objective belongs to user
    const objective = await OKRObjective.findByPk(objective_id);
    if (!objective || objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse(
          'Not authorized to reorder key results for this objective',
          403
        )
      );
    }

    // Update order indices
    for (const order of key_result_orders) {
      await OKRKeyResult.update(
        { order_index: order.order_index },
        {
          where: {
            key_result_id: order.key_result_id,
            objective_id: parseInt(objective_id),
          },
        }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Key results reordered successfully',
    });
  }
);

// @desc    Bulk update progress for multiple key results
// @route   POST /api/v1/okr/key-results/bulk-update-progress
// @access  Private
export const bulkUpdateProgress = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { progress_updates } = req.body; // Array of { key_result_id, current_value }

    if (!Array.isArray(progress_updates)) {
      return next(new ErrorResponse('progress_updates must be an array', 400));
    }

    const results = [];

    for (const update of progress_updates) {
      const { key_result_id, current_value } = update;

      const keyResult = await OKRKeyResult.findByPk(key_result_id, {
        include: ['objective'],
      });

      if (!keyResult) {
        results.push({
          key_result_id,
          success: false,
          message: 'Key result not found',
        });
        continue;
      }

      // Check if user owns this key result
      if (keyResult.objective.user_id !== req.user!.user_id) {
        results.push({
          key_result_id,
          success: false,
          message: 'Access denied',
        });
        continue;
      }

      try {
        await keyResult.updateProgress(current_value);
        results.push({
          key_result_id,
          success: true,
          message: 'Progress updated successfully',
        });
      } catch (error) {
        results.push({
          key_result_id,
          success: false,
          message: 'Failed to update progress',
        });
      }
    }

    res.status(200).json({
      success: true,
      data: results,
      message: 'Bulk progress update completed',
    });
  }
);

// @desc    Get key result analytics
// @route   GET /api/v1/okr/key-results/:key_result_id/analytics
// @access  Private
export const getKeyResultAnalytics = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Check if user owns this key result
    if (keyResult.objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse(
          'Not authorized to access analytics for this key result',
          403
        )
      );
    }

    const progressScore = keyResult.progress_score || 0;
    const progressDescription =
      OKRKeyResult.getProgressDescription(progressScore);
    const isSuccessful = OKRKeyResult.isKeyResultSuccessful(
      progressScore,
      keyResult.is_stretch_goal
    );

    res.status(200).json({
      success: true,
      data: {
        key_result_id: keyResult.key_result_id,
        title: keyResult.title,
        target_value: keyResult.target_value,
        current_value: keyResult.current_value,
        progress_score: progressScore,
        progress_description: progressDescription,
        is_successful: isSuccessful,
        is_stretch_goal: keyResult.is_stretch_goal,
        measurement_unit: keyResult.measurement_unit,
        formatted_current: OKRKeyResult.formatValue(
          keyResult.current_value || 0,
          keyResult.measurement_unit,
          keyResult.measurement_type
        ),
        formatted_target: OKRKeyResult.formatValue(
          keyResult.target_value,
          keyResult.measurement_unit,
          keyResult.measurement_type
        ),
      },
    });
  }
);

// @desc    Rate key result (only objective owner can do this)
// @route   POST /api/v1/okr/key-results/:key_result_id/rate
// @access  Private
export const rateKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;
    const { rating, rating_comment } = req.body;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective', 'responsibleUser'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Only objective owner can rate key results
    if (keyResult.objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse('Only the objective owner can rate key results', 403)
      );
    }

    // Check if the objective is ACTIVE (confirmed)
    if (keyResult.objective.status !== 'ACTIVE') {
      return next(
        new ErrorResponse(
          'Key results can only be rated when the objective is confirmed (ACTIVE)',
          400,
          'rating_not_allowed'
        )
      );
    }

    // Check if key result is approved
    if (keyResult.status !== OKRKeyResultStatus.APPROVED) {
      return next(
        new ErrorResponse(
          'Key results can only be rated when they are approved',
          400,
          'rating_not_allowed'
        )
      );
    }

    // Validate rating value (1-5)
    if (!rating || rating < 1 || rating > 5) {
      return next(new ErrorResponse('Rating must be between 1 and 5', 400));
    }

    // Update the key result with rating
    await keyResult.update({
      objective_owner_rating: rating,
      objective_owner_rating_comment: rating_comment || null,
      objective_owner_rated_at: new Date(),
    });

    // Create notification for key result creator/responsible user if they exist
    if (keyResult.responsible_user_id || keyResult.created_by_user_id) {
      const targetUserId =
        keyResult.responsible_user_id || keyResult.created_by_user_id;

      await Notification.create({
        user_id: targetUserId!,
        type: 'okr_key_result_rated',
        title: 'Key Result bewertet',
        message: `${req.user!.first_name} ${req.user!.last_name} hat Ihr Key Result "${keyResult.title}" mit ${rating}/5 bewertet.`,
        data: {
          key_result_id: keyResult.key_result_id,
          objective_id: keyResult.objective_id,
          rating,
          rating_comment,
        },
        target_role: null,
      });
    }

    res.status(200).json({
      success: true,
      data: keyResult,
      message: 'Key result successfully rated',
    });
  }
);

// @desc    Submit key result for approval (Creator submits DRAFT → PENDING_APPROVAL)
// @route   POST /api/v1/okr/key-results/:key_result_id/submit
// @access  Private
export const submitKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective', 'responsibleUser'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Only the creator can submit their own key result
    if (
      keyResult.responsible_user_id !== req.user!.user_id &&
      keyResult.created_by_user_id !== req.user!.user_id
    ) {
      return next(
        new ErrorResponse('Not authorized to submit this key result', 403)
      );
    }

    // Can only submit if it's currently in DRAFT or NEEDS_REVISION status
    if (
      keyResult.status !== OKRKeyResultStatus.DRAFT &&
      keyResult.status !== OKRKeyResultStatus.NEEDS_REVISION
    ) {
      return next(
        new ErrorResponse(
          'Key result can only be submitted when it is in DRAFT or NEEDS_REVISION status',
          400
        )
      );
    }

    // Update status to PENDING_APPROVAL
    await keyResult.update({
      status: OKRKeyResultStatus.PENDING_APPROVAL,
      rejection_reason: null, // Clear previous rejection reason
    });

    // Create notification for objective owner
    console.log('Creating notification for objective owner:', {
      owner_user_id: keyResult.objective.user_id,
      submitter: `${req.user!.first_name} ${req.user!.last_name}`,
      keyResultTitle: keyResult.title,
    });

    const notification = await Notification.create({
      user_id: keyResult.objective.user_id,
      type: 'okr_key_result_submitted',
      title: 'Key Result eingereicht',
      message: `${req.user!.first_name} ${req.user!.last_name} hat ein Key Result eingereicht: "${keyResult.title}"`,
      data: { link: `/goal-agreement/${keyResult.objective.user_instance_id}` },
      is_read: false,
      target_role: 'employee', // Notification for employee role
    });

    console.log('Notification created:', notification.notification_id);

    res.status(200).json({
      success: true,
      data: keyResult,
      message: 'Key result submitted for approval',
    });
  }
);

// @desc    Approve key result (Objective Owner approves PENDING_APPROVAL → APPROVED)
// @route   POST /api/v1/okr/key-results/:key_result_id/approve
// @access  Private
export const approveKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective', 'responsibleUser', 'createdBy'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Only objective owner can approve
    if (keyResult.objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse('Not authorized to approve this key result', 403)
      );
    }

    // Can only approve if it's currently in PENDING_APPROVAL status
    if (keyResult.status !== OKRKeyResultStatus.PENDING_APPROVAL) {
      return next(
        new ErrorResponse(
          'Key result can only be approved when it is in PENDING_APPROVAL status',
          400
        )
      );
    }

    // Update status to APPROVED
    await keyResult.update({
      status: OKRKeyResultStatus.APPROVED,
      approval_status: 'APPROVED',
      approved_by_user_id: req.user!.user_id,
      approved_at: new Date(),
    });

    // Create notification for key result creator
    const creatorId =
      keyResult.responsible_user_id || keyResult.created_by_user_id;
    if (creatorId) {
      await Notification.create({
        user_id: creatorId,
        type: 'okr_key_result_approved',
        title: 'Key Result genehmigt',
        message: `Ihr Key Result "${keyResult.title}" wurde genehmigt`,
        data: {
          link: `/goal-agreement/${keyResult.objective.user_instance_id}`,
        },
        is_read: false,
        target_role: 'employee',
      });
    }

    res.status(200).json({
      success: true,
      data: keyResult,
      message: 'Key result approved',
    });
  }
);

// @desc    Reject key result (Objective Owner rejects PENDING_APPROVAL → NEEDS_REVISION)
// @route   POST /api/v1/okr/key-results/:key_result_id/reject
// @access  Private
export const rejectKeyResult = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key_result_id } = req.params;
    const { reason } = req.body;

    // Reason is required
    if (!reason || reason.trim().length === 0) {
      return next(
        new ErrorResponse(
          'Reason is required when rejecting a key result',
          400,
          'reason_required'
        )
      );
    }

    const keyResult = await OKRKeyResult.findByPk(key_result_id, {
      include: ['objective', 'responsibleUser', 'createdBy'],
    });

    if (!keyResult) {
      return next(
        new ErrorResponse(
          `Key result not found with id of ${key_result_id}`,
          404
        )
      );
    }

    // Only objective owner can reject
    if (keyResult.objective.user_id !== req.user!.user_id) {
      return next(
        new ErrorResponse('Not authorized to reject this key result', 403)
      );
    }

    // Can only reject if it's currently in PENDING_APPROVAL status
    if (keyResult.status !== OKRKeyResultStatus.PENDING_APPROVAL) {
      return next(
        new ErrorResponse(
          'Key result can only be rejected when it is in PENDING_APPROVAL status',
          400
        )
      );
    }

    // Update status to NEEDS_REVISION (back to editable state)
    await keyResult.update({
      status: OKRKeyResultStatus.NEEDS_REVISION,
      approval_status: 'NEEDS_REVISION',
      rejection_reason: reason.trim(),
    });

    // Create notification for key result creator
    const creatorId =
      keyResult.responsible_user_id || keyResult.created_by_user_id;
    if (creatorId) {
      await Notification.create({
        user_id: creatorId,
        type: 'okr_key_result_rejected',
        title: 'Key Result: Anpassung erforderlich',
        message: `Ihr Key Result "${keyResult.title}" muss angepasst werden: ${reason}`,
        data: {
          link: `/goal-agreement/${keyResult.objective.user_instance_id}`,
        },
        is_read: false,
        target_role: 'employee',
      });
    }

    res.status(200).json({
      success: true,
      data: keyResult,
      message: 'Key result sent back for revision',
    });
  }
);
