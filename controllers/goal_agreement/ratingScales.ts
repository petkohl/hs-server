import { Request, Response } from 'express';
import { CompassRatingScale } from '../../database/models/goal_agreement/compass_rating_scale';
import { LeadRatingScale } from '../../database/models/goal_agreement/lead_rating_scale';
import { NaviRatingScale } from '../../database/models/goal_agreement/navi_rating_scale';
import { OKRRatingScale } from '../../database/models/goal_agreement/okr_rating_scale';
import { RatingScaleType } from '../../database/models/goal_agreement/goal_agreement_template';
import asyncHandler from '../../middleware/async';

// @desc    Get rating scale by type
// @route   GET /api/goal-agreement/rating-scales/:type
// @access  Public
export const getRatingScale = asyncHandler(
  async (req: Request, res: Response) => {
    const { type } = req.params;

    // Validate rating scale type
    if (!Object.values(RatingScaleType).includes(type as RatingScaleType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid rating scale type',
      });
    }

    let ratingScale;

    switch (type) {
      case RatingScaleType.COMPASS:
        ratingScale = await CompassRatingScale.findAll({
          order: [['point', 'ASC']],
        });
        break;

      case RatingScaleType.LEAD:
        // LEAD rating scale is static (1-4 points)
        ratingScale = [
          {
            point: 1,
            rating: 'Nicht erfüllt',
            description: 'Ziel wurde nicht erreicht',
          },
          {
            point: 2,
            rating: 'Teilweise erfüllt',
            description: 'Ziel teilweise erreicht',
          },
          {
            point: 3,
            rating: 'Erfüllt',
            description: 'Ziel erreicht',
          },
          {
            point: 4,
            rating: 'Übertroffen',
            description: 'Ziel übertroffen',
          },
        ];
        break;

      case RatingScaleType.NAVI:
        // NAVI rating scale is static (1-3 points)
        ratingScale = [
          {
            point: 1,
            rating: 'Rot',
            description: 'Kritischer Bereich',
          },
          {
            point: 2,
            rating: 'Gelb',
            description: 'Verbesserungsbedarf',
          },
          {
            point: 3,
            rating: 'Grün',
            description: 'Ziel erreicht',
          },
        ];
        break;

      case RatingScaleType.OKR:
        ratingScale = await OKRRatingScale.findAll({
          order: [['percentage', 'ASC']],
        });
        break;

      default:
        return res.status(400).json({
          success: false,
          error: 'Unsupported rating scale type',
        });
    }

    res.status(200).json({
      success: true,
      data: ratingScale,
    });
  }
);
