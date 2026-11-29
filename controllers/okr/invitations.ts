import { Request, Response } from 'express';
import { Op } from 'sequelize';

import {
  OKRInvitation,
  OKRInvitationStatus,
} from '../../database/models/goal_agreement/okr_invitation';
import { OKRObjective } from '../../database/models/goal_agreement/okr_objective';
import { Notification } from '../../database/models/notification';
import { User } from '../../database/models/user';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';
import sendEmail from '../../utils/sendEmail';

// Get invitations for a user (both sent and received)
export const getInvitations = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { type = 'received' } = req.query; // 'received' or 'sent'

    if (!user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    const whereClause =
      type === 'sent'
        ? { invited_by_user_id: user.user_id }
        : { invited_user_id: user.user_id };

    const invitations = await OKRInvitation.findAll({
      where: whereClause,
      include: [
        {
          model: OKRObjective,
          as: 'objective',
          include: [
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
        {
          model: User,
          as: 'invitedUser',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json(invitations);
  }
);

// Create a new invitation
export const createInvitation = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { objective_id, invited_user_id, message, expires_at } = req.body;

    if (!user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    // Verify the user owns the objective
    const objective = await OKRObjective.findOne({
      where: {
        objective_id,
        user_id: user.user_id,
      },
    });

    if (!objective) {
      return next(
        new ErrorResponse(
          'Objective not found or you do not have permission to invite users',
          404
        )
      );
    }

    // Check if user is trying to invite themselves
    if (invited_user_id === user.user_id) {
      return next(new ErrorResponse('You cannot invite yourself', 400));
    }

    // Check if invitation already exists
    const existingInvitation = await OKRInvitation.findOne({
      where: {
        objective_id,
        invited_user_id,
        status: OKRInvitationStatus.ACCEPTED,
      },
    });

    if (existingInvitation) {
      return next(
        new ErrorResponse('User is already invited to this objective', 400)
      );
    }

    // Create the invitation
    // Invitations start as PENDING and must be accepted by the invited user
    const invitation = await OKRInvitation.create({
      objective_id,
      invited_by_user_id: user.user_id,
      invited_user_id,
      message,
      expires_at: expires_at ? new Date(expires_at) : null,
      status: OKRInvitationStatus.PENDING,
      responded_at: null, // Will be set when user responds
    });

    // Fetch the created invitation with associations
    const createdInvitation = await OKRInvitation.findByPk(
      invitation.invitation_id,
      {
        include: [
          {
            model: OKRObjective,
            as: 'objective',
            include: [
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
          {
            model: User,
            as: 'invitedUser',
            attributes: ['user_id', 'first_name', 'last_name', 'email'],
          },
        ],
      }
    );

    // Create notification for the invited user
    try {
      await Notification.create({
        user_id: invited_user_id,
        type: 'okr_invitation_received',
        title: 'Zu OKR eingeladen',
        message: `${user.first_name} ${user.last_name} hat Sie eingeladen, Key Results für das Objective "${objective.title}" beizutragen. Sie können jetzt Key Results erstellen.`,
        data: {
          invitation_id: invitation.invitation_id,
          objective_id: objective.objective_id,
          objective_title: objective.title,
          invited_by_user_id: user.user_id,
          invited_by_name: `${user.first_name} ${user.last_name}`,
        },
        target_role: 'employee',
      });

      // Send email notification (currently disabled)
      // TODO: Re-enable email notifications when needed
      /*
      const invitedUser = await User.findByPk(invited_user_id);
      if (invitedUser?.email) {
        await sendEmail({
          email: invitedUser.email,
          subject: 'Neue OKR-Einladung - Key Result erstellen',
          message: `
Hallo ${invitedUser.first_name},

${user.first_name} ${user.last_name} hat Sie eingeladen, ein Key Result für das folgende Objective zu erstellen:

Objective: ${objective.title}
${objective.description ? `Beschreibung: ${objective.description}` : ''}
${message ? `Nachricht: ${message}` : ''}

Bitte loggen Sie sich in das System ein, um die Einladung anzunehmen und ein Key Result zu erstellen.

Mit freundlichen Grüßen,
Ihr OKR-Team
          `.trim(),
        });
      }
      */
    } catch (notificationError) {
      console.error(
        'Error creating notification or sending email:',
        notificationError
      );
      // Don't fail the invitation creation if notification fails
    }

    res.status(201).json(createdInvitation);
  }
);

// Respond to an invitation (accept/decline)
// NOTE: This function is deprecated since invitations are now auto-accepted upon creation
// Keeping it for backwards compatibility, but it will only work for legacy PENDING invitations
export const respondToInvitation = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { invitation_id } = req.params;
    const { action } = req.body; // 'accept' or 'decline'

    if (!user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    const invitation = await OKRInvitation.findOne({
      where: {
        invitation_id,
        invited_user_id: user.user_id,
        status: OKRInvitationStatus.PENDING,
      },
    });

    if (!invitation) {
      return next(
        new ErrorResponse('Invitation not found or already responded to', 404)
      );
    }

    // Check if invitation has expired
    if (invitation.expires_at && new Date() > invitation.expires_at) {
      await invitation.update({ status: OKRInvitationStatus.EXPIRED });
      return next(new ErrorResponse('Invitation has expired', 400));
    }

    const newStatus =
      action === 'accept'
        ? OKRInvitationStatus.ACCEPTED
        : OKRInvitationStatus.DECLINED;

    await invitation.update({
      status: newStatus,
      responded_at: new Date(),
    });

    // Fetch updated invitation with associations
    const updatedInvitation = await OKRInvitation.findByPk(
      invitation.invitation_id,
      {
        include: [
          {
            model: OKRObjective,
            as: 'objective',
            include: [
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
          {
            model: User,
            as: 'invitedUser',
            attributes: ['user_id', 'first_name', 'last_name', 'email'],
          },
        ],
      }
    );

    res.json(updatedInvitation);
  }
);

// Cancel an invitation (only by the inviter)
// This removes the user's access to contribute to the objective
export const cancelInvitation = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { invitation_id } = req.params;

    if (!user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    const invitation = await OKRInvitation.findOne({
      where: {
        invitation_id,
        invited_by_user_id: user.user_id,
        status: OKRInvitationStatus.ACCEPTED,
      },
    });

    if (!invitation) {
      return next(
        new ErrorResponse(
          'Invitation not found or you do not have permission to cancel it',
          404
        )
      );
    }

    await invitation.update({ status: OKRInvitationStatus.DECLINED });

    res.json({ message: 'Invitation cancelled successfully' });
  }
);

// Get users that can be invited to an objective
export const getInvitableUsers = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { objective_id } = req.params;

    if (!user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    // Convert objective_id to number
    const objectiveId = parseInt(objective_id, 10);
    if (isNaN(objectiveId)) {
      return next(new ErrorResponse('Invalid objective_id', 400));
    }

    // Verify the user owns the objective
    const objective = await OKRObjective.findOne({
      where: {
        objective_id: objectiveId,
        user_id: user.user_id,
      },
    });

    if (!objective) {
      return next(
        new ErrorResponse(
          'Objective not found or you do not have permission',
          404
        )
      );
    }

    // Get all users in the same company, excluding the objective owner
    if (!user.company_id) {
      return res.json([]);
    }

    const users = await User.findAll({
      where: {
        company_id: user.company_id,
        user_id: {
          [Op.ne]: user.user_id,
        },
      },
      attributes: ['user_id', 'first_name', 'last_name', 'email', 'company_id'],
      order: [['first_name', 'ASC']],
    });

    res.json(users);
  }
);

// Search users for OKR invitations
export const searchUsers = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { q } = req.query;

    if (!user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    if (!q || q.toString().length < 2) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const users = await User.findAll({
      where: {
        user_id: {
          [Op.ne]: user.user_id,
        },
        [Op.or]: [
          { first_name: { [Op.iLike]: `%${q}%` } },
          { last_name: { [Op.iLike]: `%${q}%` } },
          { email: { [Op.iLike]: `%${q}%` } },
        ],
      },
      attributes: ['user_id', 'first_name', 'last_name', 'email'],
      order: [['first_name', 'ASC']],
      limit: 20,
    });

    res.status(200).json({
      success: true,
      data: users,
    });
  }
);
