import {
  OKRInvitation,
  OKRInvitationStatus,
} from '../database/models/goal_agreement/okr_invitation';
import { OKRKeyResult } from '../database/models/goal_agreement/okr_key_result';
import { OKRObjective } from '../database/models/goal_agreement/okr_objective';
import ErrorResponse from '../utils/errorResponse';
import asyncHandler from './async';

// Helper function to check if user can manage key results for an objective
const canManageKeyResults = async (
  userId: number,
  objectiveId: number
): Promise<boolean> => {
  const objective = await OKRObjective.findByPk(objectiveId);

  if (!objective) {
    return false;
  }

  // Objective owner can always manage key results
  if (objective.user_id === userId) {
    return true;
  }

  // Check if user is invited (PENDING, KEY_RESULT_CREATED, or ACCEPTED)
  const invitation = await OKRInvitation.findOne({
    where: {
      objective_id: objectiveId,
      invited_user_id: userId,
      status: [
        OKRInvitationStatus.PENDING, 
        OKRInvitationStatus.KEY_RESULT_CREATED,
        OKRInvitationStatus.ACCEPTED
      ],
    },
  });

  return !!invitation;
};

// Middleware to check if user can manage key results for an objective (full management)
export const canManageObjectiveKeyResults = asyncHandler(
  async (req, res, next) => {
    const { objective_id } = req.params;
    const userId = req.user!.user_id;

    if (!objective_id) {
      return next(
        new ErrorResponse(
          'Objective ID is required',
          400,
          'missing_objective_id'
        )
      );
    }

    const objective = await OKRObjective.findByPk(parseInt(objective_id));

    if (!objective) {
      return next(
        new ErrorResponse('Objective not found', 404, 'objective_not_found')
      );
    }

    // Only objective owner can fully manage key results (reorder, etc.)
    if (objective.user_id !== userId) {
      return next(
        new ErrorResponse(
          'Only the objective owner can manage key results',
          403,
          'access_denied'
        )
      );
    }

    next();
  }
);

// Middleware to check if user can create key results for an objective
export const canCreateKeyResults = asyncHandler(async (req, res, next) => {
  const { objective_id } = req.params;
  const userId = req.user!.user_id;

  if (!objective_id) {
    return next(
      new ErrorResponse('Objective ID is required', 400, 'missing_objective_id')
    );
  }

  const canManage = await canManageKeyResults(userId, parseInt(objective_id));

  if (!canManage) {
    return next(
      new ErrorResponse(
        'Not authorized to create key results for this objective',
        403,
        'access_denied'
      )
    );
  }

  next();
});

// Middleware to check if user can edit a specific key result
export const canEditKeyResult = asyncHandler(async (req, res, next) => {
  const { key_result_id } = req.params;
  const userId = req.user!.user_id;

  if (!key_result_id) {
    return next(
      new ErrorResponse(
        'Key result ID is required',
        400,
        'missing_key_result_id'
      )
    );
  }

  const keyResult = await OKRKeyResult.findByPk(key_result_id, {
    include: ['objective'],
  });

  if (!keyResult) {
    return next(
      new ErrorResponse(
        `Key result not found with id of ${key_result_id}`,
        404,
        'key_result_not_found'
      )
    );
  }

  // Check if user can manage key results for this objective
  const canManage = await canManageKeyResults(userId, keyResult.objective_id);
  if (!canManage) {
    return next(
      new ErrorResponse(
        'Not authorized to manage key results for this objective',
        403,
        'access_denied'
      )
    );
  }

  // Check if user can edit this specific key result
  const isObjectiveOwner = keyResult.objective.user_id === userId;
  const isResponsibleUser = keyResult.responsible_user_id === userId;
  const isCreator = keyResult.created_by_user_id === userId;
  const keyResultStatus = keyResult.status;

  // For DELETE requests:
  if (req.method === 'DELETE') {
    // DRAFT or NEEDS_REVISION: Only creator can delete
    if (keyResultStatus === 'DRAFT' || keyResultStatus === 'NEEDS_REVISION') {
      if (!isResponsibleUser && !isCreator) {
        return next(
          new ErrorResponse(
            'Only the creator can delete DRAFT or NEEDS_REVISION key results',
            403,
            'delete_denied'
          )
        );
      }
      return next();
    }

    // PENDING_APPROVAL: Only objective owner can delete
    if (keyResultStatus === 'PENDING_APPROVAL') {
      if (!isObjectiveOwner) {
        return next(
          new ErrorResponse(
            'Only the objective owner can delete PENDING_APPROVAL key results',
            403,
            'delete_denied'
          )
        );
      }
      return next();
    }

    // APPROVED: Cannot delete
    return next(
      new ErrorResponse(
        'Cannot delete approved key results',
        403,
        'cannot_delete_approved'
      )
    );
  }

  // For UPDATE requests:
  // DRAFT or NEEDS_REVISION: Only creator can edit
  if (keyResultStatus === 'DRAFT' || keyResultStatus === 'NEEDS_REVISION') {
    if (!isResponsibleUser && !isCreator) {
      return next(
        new ErrorResponse(
          'Only the creator can edit DRAFT or NEEDS_REVISION key results',
          403,
          'edit_denied'
        )
      );
    }
    return next();
  }

  // PENDING_APPROVAL: Cannot edit - must approve or reject
  if (keyResultStatus === 'PENDING_APPROVAL') {
    return next(
      new ErrorResponse(
        'Cannot edit PENDING_APPROVAL key results. Please approve or request revision.',
        403,
        'cannot_edit_pending'
      )
    );
  }

  // APPROVED: No direct editing allowed (use progress update endpoint instead)
  if (keyResultStatus === 'APPROVED') {
    return next(
      new ErrorResponse(
        'Cannot edit approved key results directly. Use the progress update endpoint.',
        403,
        'cannot_edit_approved'
      )
    );
  }

  next();
});

// Middleware to check if user can update progress (only objective owner)
export const canUpdateProgress = asyncHandler(async (req, res, next) => {
  const { key_result_id } = req.params;
  const userId = req.user!.user_id;

  if (!key_result_id) {
    return next(
      new ErrorResponse(
        'Key result ID is required',
        400,
        'missing_key_result_id'
      )
    );
  }

  const keyResult = await OKRKeyResult.findByPk(key_result_id, {
    include: ['objective'],
  });

  if (!keyResult) {
    return next(
      new ErrorResponse(
        `Key result not found with id of ${key_result_id}`,
        404,
        'key_result_not_found'
      )
    );
  }

  // Only the objective owner can update progress
  if (keyResult.objective.user_id !== userId) {
    return next(
      new ErrorResponse(
        'Only the objective owner can update progress',
        403,
        'progress_update_denied'
      )
    );
  }

  next();
});

// Middleware to check if user can rate key results (only objective owner)
export const canRateKeyResult = asyncHandler(async (req, res, next) => {
  const { key_result_id } = req.params;
  const userId = req.user!.user_id;

  if (!key_result_id) {
    return next(
      new ErrorResponse(
        'Key result ID is required',
        400,
        'missing_key_result_id'
      )
    );
  }

  const keyResult = await OKRKeyResult.findByPk(key_result_id, {
    include: ['objective'],
  });

  if (!keyResult) {
    return next(
      new ErrorResponse(
        `Key result not found with id of ${key_result_id}`,
        404,
        'key_result_not_found'
      )
    );
  }

  // Only the objective owner can rate key results
  if (keyResult.objective.user_id !== userId) {
    return next(
      new ErrorResponse(
        'Only the objective owner can rate key results',
        403,
        'rating_denied'
      )
    );
  }

  next();
});
