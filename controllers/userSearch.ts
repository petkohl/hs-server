import { User } from 'database/models/user';
import { Request, Response } from 'express';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';
import ErrorResponse from 'utils/errorResponse';

/**
 * Search users by name or email
 * @route GET /api/v1/user/search
 * @access Private
 */
export const searchUsers = asyncHandler(
  async (req: Request, res: Response) => {
    const { q: searchTerm } = req.query;

    if (!searchTerm || typeof searchTerm !== 'string' || searchTerm.length < 2) {
      return res.status(200).json([]);
    }

    const users = await User.findAll({
      where: {
        [Op.or]: [
          {
            first_name: {
              [Op.iLike]: `%${searchTerm}%`,
            },
          },
          {
            last_name: {
              [Op.iLike]: `%${searchTerm}%`,
            },
          },
          {
            email: {
              [Op.iLike]: `%${searchTerm}%`,
            },
          },
          {
            [Op.and]: [
              {
                first_name: {
                  [Op.iLike]: `%${searchTerm.split(' ')[0]}%`,
                },
              },
              {
                last_name: {
                  [Op.iLike]: `%${searchTerm.split(' ')[1] || ''}%`,
                },
              },
            ],
          },
        ],
      },
      attributes: ['user_id', 'first_name', 'last_name', 'email'],
      include: [
        {
          model: User.associations.avatar.target,
          as: 'avatar',
          attributes: ['avatar_id', 'type', 'initials', 'filename', 'user_color', 'user_id'],
        },
      ],
      limit: 20, // Limit results to prevent performance issues
      order: [
        ['first_name', 'ASC'],
        ['last_name', 'ASC'],
      ],
    });

    res.status(200).json(users);
  }
);
