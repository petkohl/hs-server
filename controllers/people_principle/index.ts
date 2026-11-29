import { NextFunction, Request, Response } from 'express';
import { Op } from 'sequelize';

import { Notification } from '../../database/models/notification';
import {
  getRatingScale as getRatingScaleFromModel,
  PeoplePrinciple,
  PeoplePrincipleInvitation,
  PeoplePrincipleRating,
} from '../../database/models/people_principle';
import { User } from '../../database/models/user';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

// @desc    Get all people principles
// @route   GET /api/people-principles
// @access  Public
export const getPeoplePrinciples = asyncHandler(
  async (req: Request, res: Response) => {
    const principles = await PeoplePrinciple.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC']],
    });

    res.status(200).json({
      success: true,
      count: principles.length,
      data: principles,
    });
  }
);

// @desc    Create new people principle
// @route   POST /api/people-principles
// @access  Private (Admin only)
export const createPeoplePrinciple = asyncHandler(
  async (req: Request, res: Response) => {
    const principle = await PeoplePrinciple.create(req.body);

    res.status(201).json({
      success: true,
      data: principle,
    });
  }
);

// @desc    Update people principle
// @route   PUT /api/people-principles/:id
// @access  Private (Admin only)
export const updatePeoplePrinciple = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    let principle = await PeoplePrinciple.findByPk(req.params.id);

    if (!principle) {
      return next(
        new ErrorResponse(
          `People principle not found with id of ${req.params.id}`,
          404
        )
      );
    }

    principle = await principle.update(req.body);

    res.status(200).json({
      success: true,
      data: principle,
    });
  }
);

// @desc    Delete people principle
// @route   DELETE /api/people-principles/:id
// @access  Private (Admin only)
export const deletePeoplePrinciple = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const principle = await PeoplePrinciple.findByPk(req.params.id);

    if (!principle) {
      return next(
        new ErrorResponse(
          `People principle not found with id of ${req.params.id}`,
          404
        )
      );
    }

    await principle.destroy();

    res.status(200).json({
      success: true,
      data: {},
    });
  }
);

// @desc    Get rating scale
// @route   GET /api/people-principles/rating-scale
// @access  Public
export const getRatingScale = asyncHandler(
  async (req: Request, res: Response) => {
    const ratingScale = getRatingScaleFromModel();

    res.status(200).json({
      success: true,
      data: ratingScale,
    });
  }
);

// @desc    Get user's people principle ratings
// @route   GET /api/people-principles/ratings/user/:userId
// @access  Private
export const getUserRatings = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const userIdNumber = parseInt(userId);
    const { type } = req.query; // 'self' or 'others' or 'all'

    // Validate userId parameter
    if (isNaN(userIdNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID parameter',
      });
    }

    let whereClause: any = {};

    if (type === 'self') {
      whereClause = {
        evaluated_user_id: userIdNumber,
        is_self_evaluation: true,
      };
    } else if (type === 'others') {
      whereClause = {
        evaluated_user_id: userIdNumber,
        is_self_evaluation: false,
      };
    } else {
      whereClause = { evaluated_user_id: userIdNumber };
    }

    const ratings = await PeoplePrincipleRating.findAll({
      where: whereClause,
      include: [
        {
          model: PeoplePrinciple,
          attributes: ['principle_name', 'level', 'description'],
        },
        {
          model: User,
          as: 'evaluator',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'evaluator_user_id',
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings,
    });
  }
);

// @desc    Create people principle rating
// @route   POST /api/people-principles/ratings
// @access  Private
export const createRating = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      evaluated_user_id,
      principle_id,
      rating_value,
      comment,
      is_self_evaluation,
      year,
    } = req.body;
    const evaluator_user_id = req.user?.user_id;
    const currentYear = year || new Date().getFullYear();

    // Check if rating already exists for this year
    const existingRating = await PeoplePrincipleRating.findOne({
      where: {
        evaluated_user_id,
        principle_id,
        evaluator_user_id,
        year: currentYear,
      },
    });

    if (existingRating) {
      return next(
        new ErrorResponse(
          'Rating already exists for this user, principle and year',
          400
        )
      );
    }

    const rating = await PeoplePrincipleRating.create({
      evaluated_user_id,
      evaluator_user_id,
      principle_id,
      rating_value,
      comment,
      is_self_evaluation,
      year: currentYear,
      status: 'DONE',
      completed_at: new Date(),
    });

    // Notify the evaluated user about the received feedback (only if not self-evaluation)
    if (!is_self_evaluation) {
      try {
        // Get evaluator's name
        const evaluator = await User.findByPk(evaluator_user_id);
        const evaluatorName = evaluator
          ? `${evaluator.first_name} ${evaluator.last_name}`
          : 'Ein Kollege';

        // Create notification for feedback received
        await Notification.create({
          user_id: evaluated_user_id,
          type: 'people_principle_feedback_received',
          title: 'Neues Feedback erhalten',
          message: `${evaluatorName} hat Ihnen ein People Principles Feedback für das Jahr ${currentYear} gegeben.`,
          target_role: 'employee',
          data: {
            evaluator_name: evaluatorName,
            year: currentYear,
            type: 'people_principle_feedback_received',
          },
        });
      } catch (error) {
        console.error('Failed to send feedback received notification:', error);
        // Don't fail the request if notification fails
      }
    }

    res.status(201).json({
      success: true,
      data: rating,
    });
  }
);

// @desc    Create multiple ratings at once (for batch feedback submission)
// @route   POST /api/people-principles/ratings/batch
// @access  Private
export const createBatchRatings = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { ratings, invitation_id } = req.body;

    if (!ratings || !Array.isArray(ratings) || ratings.length === 0) {
      return next(new ErrorResponse('Ratings array is required', 400));
    }

    if (!invitation_id) {
      return next(new ErrorResponse('Invitation ID is required', 400));
    }

    try {
      const currentYear = new Date().getFullYear();
      const createdRatings = [];

      // Create all ratings
      for (const ratingData of ratings) {
        const {
          evaluated_user_id,
          evaluator_user_id,
          principle_id,
          rating_value,
          comment,
          is_self_evaluation = false,
        } = ratingData;

        // Validate required fields
        if (
          !evaluated_user_id ||
          !evaluator_user_id ||
          !principle_id ||
          !rating_value
        ) {
          continue; // Skip invalid ratings
        }

        const rating = await PeoplePrincipleRating.create({
          evaluated_user_id,
          evaluator_user_id,
          principle_id,
          rating_value,
          comment,
          is_self_evaluation,
          year: currentYear,
          status: 'DONE',
          completed_at: new Date(),
        });

        createdRatings.push(rating);
      }

      // Send only ONE notification for the entire feedback batch (only if not self-evaluation)
      if (createdRatings.length > 0 && !createdRatings[0].is_self_evaluation) {
        try {
          const evaluator = await User.findByPk(
            createdRatings[0].evaluator_user_id
          );
          const evaluatorName = evaluator
            ? `${evaluator.first_name} ${evaluator.last_name}`
            : 'Ein Kollege';

          await Notification.create({
            user_id: createdRatings[0].evaluated_user_id,
            type: 'people_principle_feedback_received',
            title: 'Neues Feedback erhalten',
            message: `${evaluatorName} hat Ihnen ein People Principles Feedback für das Jahr ${currentYear} gegeben.`,
            target_role: 'employee',
            data: {
              evaluator_name: evaluatorName,
              year: currentYear,
              type: 'people_principle_feedback_received',
            },
          });
        } catch (error) {
          console.error(
            'Failed to send feedback received notification:',
            error
          );
          // Don't fail the request if notification fails
        }
      }

      // Update invitation status to DONE after successful batch rating creation
      if (createdRatings.length > 0 && !createdRatings[0].is_self_evaluation) {
        try {
          const invitation = await PeoplePrincipleInvitation.findByPk(invitation_id);
          if (invitation && invitation.status === 'PENDING') {
            await invitation.update({
              status: 'DONE',
              done_at: new Date(),
            });
          }
        } catch (error) {
          console.error('Failed to update invitation status:', error);
          // Don't fail the request if status update fails
        }
      }

      res.status(201).json({
        success: true,
        data: createdRatings,
        message: `Successfully created ${createdRatings.length} ratings`,
      });
    } catch (error) {
      console.error('Error creating batch ratings:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create batch ratings',
      });
    }
  }
);

// @desc    Update people principle rating
// @route   PUT /api/people-principles/ratings/:id
// @access  Private
export const updateRating = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    let rating = await PeoplePrincipleRating.findByPk(req.params.id);

    if (!rating) {
      return next(
        new ErrorResponse(`Rating not found with id of ${req.params.id}`, 404)
      );
    }

    // Check if user can update this rating
    if (rating.evaluator_user_id !== req.user?.user_id) {
      return next(
        new ErrorResponse('Not authorized to update this rating', 403)
      );
    }

    rating = await rating.update(req.body);

    res.status(200).json({
      success: true,
      data: rating,
    });
  }
);

// @desc    Delete people principle rating
// @route   DELETE /api/people-principles/ratings/:id
// @access  Private
export const deleteRating = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const rating = await PeoplePrincipleRating.findByPk(req.params.id);

    if (!rating) {
      return next(
        new ErrorResponse(`Rating not found with id of ${req.params.id}`, 404)
      );
    }

    // Check if user can delete this rating
    if (rating.evaluator_user_id !== req.user?.user_id) {
      return next(
        new ErrorResponse('Not authorized to delete this rating', 403)
      );
    }

    await rating.destroy();

    res.status(200).json({
      success: true,
      data: {},
    });
  }
);

// @desc    Get user's invitations
// @route   GET /api/people-principles/invitations/user/:userId
// @access  Private
export const getUserInvitations = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const userIdNumber = parseInt(userId);
    const { type } = req.query; // 'received' or 'sent' or 'all'

    // Validate userId parameter
    if (isNaN(userIdNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID parameter',
      });
    }

    let whereClause: any = {};

    if (type === 'received') {
      whereClause = { invited_user_id: userIdNumber };
    } else if (type === 'sent') {
      whereClause = { invited_by_user_id: userIdNumber };
    } else {
      whereClause = {
        [Op.or]: [
          { invited_user_id: userIdNumber },
          { invited_by_user_id: userIdNumber },
        ],
      };
    }

    const invitations = await PeoplePrincipleInvitation.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'evaluatedUser',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'evaluated_user_id',
        },
        {
          model: User,
          as: 'invitedUser',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'invited_user_id',
        },
        {
          model: User,
          as: 'invitedByUser',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'invited_by_user_id',
        },
      ],
      order: [['created_at', 'DESC']],
    });

    // For each invitation, check if there are existing ratings
    const invitationsWithRatings = await Promise.all(
      invitations.map(async (invitation) => {
        const ratings = await PeoplePrincipleRating.findAll({
          where: {
            evaluated_user_id: invitation.evaluated_user_id,
            evaluator_user_id: invitation.invited_user_id,
            year: invitation.year,
            is_self_evaluation: false,
          },
          include: [
            {
              model: PeoplePrinciple,
              attributes: [
                'principle_id',
                'principle_key',
                'principle_name',
                'level',
              ],
            },
          ],
        });

        return {
          ...invitation.toJSON(),
          ratings: ratings,
          hasRatings: ratings.length > 0,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: invitationsWithRatings.length,
      data: invitationsWithRatings,
    });
  }
);

// @desc    Create invitation
// @route   POST /api/people-principles/invitations
// @access  Private
export const createInvitation = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { evaluated_user_id, invited_user_id, message, expires_at, year } =
      req.body;
    const invited_by_user_id = req.user?.user_id;
    const currentYear = year || new Date().getFullYear();

    // Check if invitation already exists for this year
    const existingInvitation = await PeoplePrincipleInvitation.findOne({
      where: {
        evaluated_user_id,
        invited_user_id,
        year: currentYear,
        status: 'PENDING',
      },
    });

    if (existingInvitation) {
      return next(
        new ErrorResponse(
          'Invitation already exists for this user and year',
          400
        )
      );
    }

    const invitation = await PeoplePrincipleInvitation.create({
      evaluated_user_id,
      invited_user_id,
      invited_by_user_id,
      message,
      expires_at,
      year: currentYear,
      status: 'PENDING',
    });

    res.status(201).json({
      success: true,
      data: invitation,
    });
  }
);

// @desc    Update invitation status
// @route   PUT /api/people-principles/invitations/:id/status
// @access  Private
export const updateInvitationStatus = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    const { id } = req.params;
    const userId = req.user?.user_id;

    let invitation = await PeoplePrincipleInvitation.findByPk(id);

    if (!invitation) {
      return next(
        new ErrorResponse(`Invitation not found with id of ${id}`, 404)
      );
    }

    // Check if user can update this invitation
    if (invitation.invited_user_id !== userId) {
      return next(
        new ErrorResponse('Not authorized to update this invitation', 403)
      );
    }

    const updateData: any = { status };

    if (status === 'DONE') {
      updateData.done_at = new Date();
    }

    invitation = await invitation.update(updateData);

    res.status(200).json({
      success: true,
      data: invitation,
    });
  }
);

// @desc    Delete invitation
// @route   DELETE /api/people-principles/invitations/:id
// @access  Private
export const deleteInvitation = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const invitation = await PeoplePrincipleInvitation.findByPk(req.params.id);

    if (!invitation) {
      return next(
        new ErrorResponse(
          `Invitation not found with id of ${req.params.id}`,
          404
        )
      );
    }

    // Check if user can delete this invitation
    if (invitation.invited_by_user_id !== req.user?.user_id) {
      return next(
        new ErrorResponse('Not authorized to delete this invitation', 403)
      );
    }

    await invitation.destroy();

    res.status(200).json({
      success: true,
      data: {},
    });
  }
);

// @desc    Get user's people principles by year
// @route   GET /api/people-principles/years/user/:userId
// @access  Private
export const getUserYears = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const userIdNumber = parseInt(userId);
    const currentYear = new Date().getFullYear();

    // Validate userId parameter
    if (isNaN(userIdNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID parameter',
      });
    }

    // Get all ratings for the user grouped by year
    const ratings = await PeoplePrincipleRating.findAll({
      where: { evaluated_user_id: userIdNumber },
      include: [
        {
          model: PeoplePrinciple,
          attributes: ['principle_name', 'level', 'description'],
        },
        {
          model: User,
          as: 'evaluator',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'evaluator_user_id',
        },
      ],
      order: [['created_at', 'DESC']],
    });

    // Get all invitations sent by this user grouped by year
    const sentInvitations = await PeoplePrincipleInvitation.findAll({
      where: { invited_by_user_id: userIdNumber },
      order: [['created_at', 'DESC']],
    });

    // Group ratings by year
    const yearsMap = new Map();

    ratings.forEach((rating) => {
      const year = rating.year || new Date(rating.created_at).getFullYear();

      if (!yearsMap.has(year)) {
        yearsMap.set(year, {
          year,
          title: `People Principles ${year}`,
          status: 'ACTIVE', // Could be determined by business logic
          start_date: `${year}-01-01`,
          end_date: `${year}-12-31`,
          self_assessment_completed: false,
          total_ratings: 0,
          completed_ratings: 0,
          total_invitations_sent: 0,
          accepted_invitations: 0,
          ratings: [],
        });
      }

      const yearData = yearsMap.get(year);
      yearData.ratings.push(rating);

      if (rating.is_self_evaluation) {
        yearData.self_assessment_completed = true;
      }

      yearData.total_ratings++;
      if (rating.status === 'DONE') {
        yearData.completed_ratings++;
      }
    });

    // Add invitation statistics to each year
    sentInvitations.forEach((invitation) => {
      const year =
        invitation.year || new Date(invitation.created_at).getFullYear();

      if (!yearsMap.has(year)) {
        yearsMap.set(year, {
          year,
          title: `People Principles ${year}`,
          status: 'ACTIVE',
          start_date: `${year}-01-01`,
          end_date: `${year}-12-31`,
          self_assessment_completed: false,
          total_ratings: 0,
          completed_ratings: 0,
          total_invitations_sent: 0,
          accepted_invitations: 0,
          ratings: [],
        });
      }

      const yearData = yearsMap.get(year);
      yearData.total_invitations_sent++;

      if (invitation.status === 'DONE') {
        yearData.accepted_invitations++;
      }
    });

    // Ensure current year always exists with all principles
    if (!yearsMap.has(currentYear)) {
      // Get all active principles to determine total count
      const principles = await PeoplePrinciple.findAll({
        where: { is_active: true },
        attributes: ['principle_id'],
      });

      yearsMap.set(currentYear, {
        year: currentYear,
        title: `People Principles ${currentYear}`,
        status: 'ACTIVE',
        start_date: `${currentYear}-01-01`,
        end_date: `${currentYear}-12-31`,
        self_assessment_completed: false,
        total_ratings: principles.length,
        completed_ratings: 0,
        total_invitations_sent: 0,
        accepted_invitations: 0,
        ratings: [],
      });
    }

    // Convert map to array and sort by year descending
    const years = Array.from(yearsMap.values()).sort((a, b) => b.year - a.year);

    res.status(200).json({
      success: true,
      count: years.length,
      data: years,
    });
  }
);

// @desc    Get people principles for a specific year
// @route   GET /api/people-principles/years/:year/user/:userId
// @access  Private
export const getYearDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const { year, userId } = req.params;
    const yearNumber = parseInt(year);
    const userIdNumber = parseInt(userId);

    // Validate parameters
    if (isNaN(yearNumber) || isNaN(userIdNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid year or user ID parameter',
      });
    }

    // Get all principles with Staff Level descriptions for current year
    const principles = await PeoplePrinciple.findAll({
      where: {
        is_active: true,
        level: 'STAFF', // Only Staff Level for self-evaluation
      },
      order: [['sort_order', 'ASC']],
    });

    // Get all ratings for the user in this year using the year field
    const ratings = await PeoplePrincipleRating.findAll({
      where: {
        evaluated_user_id: userIdNumber,
        year: yearNumber,
      },
      include: [
        {
          model: User,
          as: 'evaluator',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'evaluator_user_id',
        },
      ],
      order: [['created_at', 'DESC']],
    });


    // Create a matrix of principles vs evaluators
    const evaluators = new Set();
    const principleRatings = new Map();

    // For current year, always include the user themselves for self-evaluation
    const currentYear = new Date().getFullYear();
    if (yearNumber === currentYear) {
      evaluators.add(parseInt(userId));
    }

    ratings.forEach((rating) => {
      evaluators.add(rating.evaluator_user_id);

      if (!principleRatings.has(rating.principle_id)) {
        principleRatings.set(rating.principle_id, new Map());
      }

      principleRatings
        .get(rating.principle_id)
        .set(rating.evaluator_user_id, rating);
    });

    // Build the response structure
    const yearData = {
      year: yearNumber,
      title: `People Principles ${year}`,
      principles: principles.map((principle) => ({
        principle_id: principle.principle_id,
        principle_name: principle.principle_name,
        level: principle.level,
        description: principle.description,
        sort_order: principle.sort_order,
        ratings: Array.from(evaluators).map((evaluatorId) => {
          const rating = principleRatings
            .get(principle.principle_id)
            ?.get(evaluatorId);
          return (
            rating || {
              principle_id: principle.principle_id,
              evaluator_user_id: evaluatorId,
              rating_value: null,
              comment: null,
              is_self_evaluation: evaluatorId === parseInt(userId),
              status: 'PENDING',
              year: yearNumber,
            }
          );
        }),
      })),
      evaluators: Array.from(evaluators).map((evaluatorId) => {
        const evaluator = ratings.find(
          (r) => r.evaluator_user_id === evaluatorId
        )?.evaluator;
        if (evaluator) {
          return evaluator;
        }

        // For current year self-evaluation, get user info
        if (evaluatorId === parseInt(userId)) {
          return {
            user_id: evaluatorId,
            first_name: 'Self',
            last_name: 'Evaluation',
          };
        }

        return {
          user_id: evaluatorId,
          first_name: 'Unknown',
          last_name: 'User',
        };
      }),
    };

    res.status(200).json({
      success: true,
      data: yearData,
    });
  }
);

// @desc    Create yearly evaluation for a user
// @route   POST /api/people-principles/years/:year/user/:userId/evaluate
// @access  Private
export const createYearlyEvaluation = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { year, userId } = req.params;
    const {
      principle_id,
      rating_value,
      comment,
      is_self_evaluation,
      evaluation,
    } = req.body;
    const evaluator_user_id = req.user?.user_id;
    const yearNumber = parseInt(year);
    const userIdNumber = parseInt(userId);

    // Validate parameters
    if (isNaN(yearNumber) || isNaN(userIdNumber)) {
      return next(new ErrorResponse('Invalid year or user ID parameter', 400));
    }

    // Check if this is a batch evaluation (array of evaluations)
    // Support both formats: direct array or object with evaluation property
    let evaluationsArray = evaluation;
    if (Array.isArray(req.body)) {
      // Frontend sends array directly
      evaluationsArray = req.body;
    } else if (Array.isArray(evaluation)) {
      // Frontend sends object with evaluation property
      evaluationsArray = evaluation;
    }
    
    if (Array.isArray(evaluationsArray)) {
      // Batch evaluation - process all evaluations at once
      const createdRatings = [];

      for (const evalData of evaluationsArray) {
        const {
          principle_id: evalPrincipleId,
          rating_value: evalRatingValue,
          comment: evalComment,
          is_self_evaluation: evalIsSelfEvaluation,
        } = evalData;

        // Convert string values to numbers with validation
        const principleId = parseInt(evalPrincipleId);
        const ratingValue = parseInt(evalRatingValue);
        
        // Validate that conversion was successful
        if (isNaN(principleId) || isNaN(ratingValue)) {
          console.error('Invalid data conversion:', {
            evalPrincipleId,
            evalRatingValue,
            principleId,
            ratingValue
          });
          continue; // Skip this evaluation
        }

        // Check if rating already exists for this year
        const existingRating = await PeoplePrincipleRating.findOne({
          where: {
            evaluated_user_id: userIdNumber,
            principle_id: principleId,
            evaluator_user_id,
            year: yearNumber,
          },
        });

        // Only process if rating_value > 0 or if there's a comment
        if (ratingValue > 0 || (evalComment && evalComment.trim() !== '')) {
          if (existingRating) {
            // Update existing rating instead of creating new one
            await existingRating.update({
              rating_value: ratingValue,
              comment: evalComment,
              updated_at: new Date(),
            });
            createdRatings.push(existingRating);
          } else {
            // Create new rating
            const rating = await PeoplePrincipleRating.create({
              evaluated_user_id: userIdNumber,
              evaluator_user_id: evaluator_user_id,
              principle_id: principleId,
              rating_value: ratingValue,
              comment: evalComment,
              is_self_evaluation: evalIsSelfEvaluation,
              year: yearNumber,
              status: 'DONE',
              completed_at: new Date(),
            });
            createdRatings.push(rating);
          }
        }
      }

      res.status(201).json({
        success: true,
        data: createdRatings,
        message: `Successfully created/updated ${createdRatings.length} evaluations`,
      });
      return;
    }

    // Single evaluation (legacy support)
    // Check if rating already exists for this year
    const existingRating = await PeoplePrincipleRating.findOne({
      where: {
        evaluated_user_id: userIdNumber,
        principle_id,
        evaluator_user_id,
        year: yearNumber,
      },
    });

    if (existingRating) {
      return next(
        new ErrorResponse(
          'Rating already exists for this user, principle and year',
          400
        )
      );
    }

    const rating = await PeoplePrincipleRating.create({
      evaluated_user_id: parseInt(userId),
      evaluator_user_id: evaluator_user_id,
      principle_id: parseInt(principle_id),
      rating_value,
      comment,
      is_self_evaluation,
      year: yearNumber,
      status: 'DONE',
      completed_at: new Date(),
    });

    // If this is not a self-evaluation, update the invitation status to DONE
    if (!is_self_evaluation) {
      const invitation = await PeoplePrincipleInvitation.findOne({
        where: {
          evaluated_user_id: parseInt(userId),
          invited_user_id: evaluator_user_id,
          year: yearNumber,
          status: 'PENDING',
        },
      });

      if (invitation) {
        await invitation.update({
          status: 'DONE',
          done_at: new Date(),
        });
      }
    }

    res.status(201).json({
      success: true,
      data: rating,
    });
  }
);

// @desc    Get evaluation progress for a specific year
// @route   GET /api/people-principles/years/:year/progress/user/:userId
// @access  Private
export const getYearlyProgress = asyncHandler(
  async (req: Request, res: Response) => {
    const { year, userId } = req.params;
    const yearNumber = parseInt(year);
    const userIdNumber = parseInt(userId);

    // Validate parameters
    if (isNaN(yearNumber) || isNaN(userIdNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid year or user ID parameter',
      });
    }

    // Get all active principles (Staff Level for current year)
    const currentYear = new Date().getFullYear();
    const principles = await PeoplePrinciple.findAll({
      where: {
        is_active: true,
        level: yearNumber === currentYear ? 'STAFF' : undefined,
      },
      order: [['sort_order', 'ASC']],
    });

    // Get all ratings for this user in this year
    const ratings = await PeoplePrincipleRating.findAll({
      where: {
        evaluated_user_id: userIdNumber,
        year: yearNumber,
      },
      include: [
        {
          model: User,
          as: 'evaluator',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'evaluator_user_id',
        },
      ],
    });

    // Calculate progress
    const isCurrentYear = yearNumber === currentYear;
    const totalPossibleRatings = isCurrentYear
      ? principles.length
      : principles.length * 2; // only self for current year
    const completedRatings = ratings.length;
    const selfEvaluations = ratings.filter((r) => r.is_self_evaluation).length;
    const otherEvaluations = ratings.filter(
      (r) => !r.is_self_evaluation
    ).length;

    const progress = {
      year: yearNumber,
      total_principles: principles.length,
      total_possible_ratings: totalPossibleRatings,
      completed_ratings: completedRatings,
      self_evaluations: selfEvaluations,
      other_evaluations: otherEvaluations,
      completion_percentage: Math.round(
        (completedRatings / totalPossibleRatings) * 100
      ),
      self_evaluation_completed: selfEvaluations === principles.length,
      missing_self_evaluations: principles.length - selfEvaluations,
      missing_other_evaluations: isCurrentYear
        ? 0
        : principles.length - otherEvaluations,
      ratings: ratings,
    };

    res.status(200).json({
      success: true,
      data: progress,
    });
  }
);

// @desc    Search users for evaluation invitations
// @route   GET /api/people-principles/users/search
// @access  Private
export const searchUsers = asyncHandler(async (req: Request, res: Response) => {
  const { q } = req.query;

  if (!q || q.toString().length < 2) {
    return res.status(200).json({
      success: true,
      data: [],
    });
  }

  const users = await User.findAll({
    where: {
      [Op.or]: [
        { first_name: { [Op.iLike]: `%${q}%` } },
        { last_name: { [Op.iLike]: `%${q}%` } },
        { email: { [Op.iLike]: `%${q}%` } },
      ],
    },
    attributes: ['user_id', 'first_name', 'last_name', 'email'],
    limit: 20,
  });

  res.status(200).json({
    success: true,
    data: users,
  });
});

// @desc    Send evaluation invitations
// @route   POST /api/people-principles/invitations
// @access  Private
export const sendInvitations = asyncHandler(
  async (req: Request, res: Response) => {
    const { invitations, year } = req.body;
    const invited_by_user_id = req.user?.user_id;
    const currentYear = year || new Date().getFullYear();


    if (
      !invitations ||
      !Array.isArray(invitations) ||
      invitations.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'No invitations provided',
      });
    }

    const createdInvitations = [];

    for (const invitation of invitations) {
      const { user_id: invited_user_id, message } = invitation;

      // Check if invitation already exists for this year
      const existingInvitation = await PeoplePrincipleInvitation.findOne({
        where: {
          evaluated_user_id: invited_by_user_id,
          invited_user_id,
          year: currentYear,
          status: 'PENDING',
        },
      });

      if (existingInvitation) {
        continue; // Skip if invitation already exists
      }

      const newInvitation = await PeoplePrincipleInvitation.create({
        evaluated_user_id: invited_by_user_id,
        invited_user_id,
        invited_by_user_id,
        message,
        year: currentYear,
        status: 'PENDING',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      });


      createdInvitations.push(newInvitation);

      // Send notification to the invited user
      try {
        const requester = await User.findByPk(invited_by_user_id);
        if (requester) {
          const requesterName = `${requester.first_name} ${requester.last_name}`;
          await Notification.create({
            user_id: invited_user_id,
            type: 'people_principle_feedback_request',
            title: 'Feedback-Anfrage erhalten',
            message: `${requesterName} hat Sie um ein People Principles Feedback für das Jahr ${currentYear} gebeten.`,
            target_role: 'employee',
            data: {
              requester_name: requesterName,
              year: currentYear,
              type: 'people_principle_feedback_request',
            },
          });
        }
      } catch (notificationError) {
        console.error(
          'Failed to send notification for invitation:',
          notificationError
        );
        // Don't fail the entire request if notification fails
      }
    }

    res.status(201).json({
      success: true,
      count: createdInvitations.length,
      data: createdInvitations,
    });
  }
);

// @desc    Get or create rating for specific invitation
// @route   GET /api/people-principles/invitations/:invitationId/rating
// @access  Private
export const getOrCreateRatingForInvitation = asyncHandler(
  async (req: Request, res: Response) => {
    const { invitationId } = req.params;
    const invitationIdNumber = parseInt(invitationId);
    const currentUserId = req.user?.user_id;

    if (isNaN(invitationIdNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invitation ID parameter',
      });
    }

    // Get the invitation
    const invitation = await PeoplePrincipleInvitation.findByPk(
      invitationIdNumber,
      {
        include: [
          {
            model: User,
            as: 'evaluatedUser',
            attributes: ['user_id', 'first_name', 'last_name'],
            foreignKey: 'evaluated_user_id',
          },
          {
            model: User,
            as: 'invitedUser',
            attributes: ['user_id', 'first_name', 'last_name'],
            foreignKey: 'invited_user_id',
          },
        ],
      }
    );

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found',
      });
    }

    // Check if current user is the invited user
    if (invitation.invited_user_id !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this invitation',
      });
    }

    // Get all people principles
    const principles = await PeoplePrinciple.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC']],
    });

    // Get existing ratings for this invitation
    const existingRatings = await PeoplePrincipleRating.findAll({
      where: {
        evaluated_user_id: invitation.evaluated_user_id,
        evaluator_user_id: invitation.invited_user_id,
        year: invitation.year,
        is_self_evaluation: false,
      },
      include: [
        {
          model: PeoplePrinciple,
          attributes: [
            'principle_id',
            'principle_key',
            'principle_name',
            'level',
          ],
        },
      ],
    });

    // Create a map of existing ratings by principle_id
    const ratingsMap = new Map();
    existingRatings.forEach((rating) => {
      ratingsMap.set(rating.principle_id, rating);
    });

    // Prepare response with all principles and their ratings
    const principlesWithRatings = principles.map((principle) => ({
      principle: principle,
      rating: ratingsMap.get(principle.principle_id) || null,
    }));

    res.status(200).json({
      success: true,
      data: {
        invitation: invitation,
        principles: principlesWithRatings,
        hasExistingRatings: existingRatings.length > 0,
      },
    });
  }
);

// @desc    Test endpoint to check if API is working
// @route   GET /api/people-principles/test
// @access  Private
export const testEndpoint = asyncHandler(
  async (req: Request, res: Response) => {
    console.log('TEST ENDPOINT CALLED!');
    res.status(200).json({
      success: true,
      message: 'Test endpoint working',
      timestamp: new Date().toISOString(),
    });
  }
);

// @desc    Get invitation statistics for a user and year
// @route   GET /api/people-principles/invitations/stats/user/:userId/year/:year
// @access  Private
export const getInvitationStats = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { userId, year } = req.params;
    const userIdNumber = parseInt(userId);
    const yearNumber = parseInt(year);

    // Validate parameters
    if (isNaN(userIdNumber) || isNaN(yearNumber)) {
      return next(new ErrorResponse('Invalid user ID or year parameter', 400));
    }

    console.log('getInvitationStats - userId:', userId, 'year:', yearNumber);

    // Debug: Check all invitations in database
    const allInvitationsInDB = await PeoplePrincipleInvitation.findAll({
      limit: 10,
      order: [['created_at', 'DESC']],
    });
    console.log(
      'getInvitationStats - ALL invitations in DB (last 10):',
      allInvitationsInDB.map((inv) => ({
        id: inv.invitation_id,
        evaluated_user_id: inv.evaluated_user_id,
        invited_user_id: inv.invited_user_id,
        invited_by_user_id: inv.invited_by_user_id,
        year: inv.year,
        status: inv.status,
        message: inv.message,
      }))
    );

    // Get all invitations sent by this user for this year
    const invitations = await PeoplePrincipleInvitation.findAll({
      where: {
        invited_by_user_id: userIdNumber,
        year: yearNumber,
      },
      include: [
        {
          model: User,
          as: 'invitedUser',
          attributes: ['user_id', 'first_name', 'last_name'],
          foreignKey: 'invited_user_id',
        },
      ],
    });

    console.log('getInvitationStats - found invitations:', invitations.length);

    // Debug: Check all invitations in database for this user
    const allInvitations = await PeoplePrincipleInvitation.findAll({
      where: {
        invited_by_user_id: userIdNumber,
      },
    });
    console.log(
      'getInvitationStats - all invitations for user:',
      allInvitations.length,
      allInvitations.map((inv) => ({
        id: inv.invitation_id,
        evaluated_user_id: inv.evaluated_user_id,
        invited_user_id: inv.invited_user_id,
        invited_by_user_id: inv.invited_by_user_id,
        year: inv.year,
        status: inv.status,
      }))
    );

    // Calculate statistics
    const totalInvitations = invitations.length;
    const pendingInvitations = invitations.filter(
      (inv) => inv.status === 'PENDING'
    ).length;
    const acceptedInvitations = invitations.filter(
      (inv) => inv.status === 'DONE'
    ).length;
    const declinedInvitations = 0; // DECLINED status not available in current enum
    const expiredInvitations = invitations.filter(
      (inv) => inv.status === 'EXPIRED'
    ).length;

    // Get completed evaluations for this user and year
    const completedEvaluations = await PeoplePrincipleRating.count({
      where: {
        evaluated_user_id: userIdNumber,
        year: yearNumber,
        is_self_evaluation: false,
        status: 'DONE',
      },
    });

    const stats = {
      year: yearNumber,
      total_invitations: totalInvitations,
      pending_invitations: pendingInvitations,
      accepted_invitations: acceptedInvitations,
      declined_invitations: declinedInvitations,
      expired_invitations: expiredInvitations,
      completed_evaluations: completedEvaluations,
      invitations: invitations,
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  }
);
