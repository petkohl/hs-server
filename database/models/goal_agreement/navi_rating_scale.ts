import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum NaviLevel {
  EXCELLENT = 6, // 25-30 Punkte
  GOOD = 4, // 15-19 Punkte
  SUFFICIENT = 3, // 10-14 Punkte
  UNSUFFICIENT = 1, // 0-4 Punkte
  VERY_GOOD = 5, // 20-24 Punkte
  WEAK = 2, // 5-9 Punkte
}

export interface NaviRatingCriteria {
  description: string;
  level: NaviLevel;
  maxPoints: number;
  minPoints: number;
}

export const NAVI_RATING_CRITERIA: NaviRatingCriteria[] = [
  {
    level: NaviLevel.UNSUFFICIENT,
    minPoints: 0,
    maxPoints: 4,
    description: 'Unzureichend – Ziel nicht erreicht',
  },
  {
    level: NaviLevel.WEAK,
    minPoints: 5,
    maxPoints: 9,
    description: 'Schwach – deutliche Abweichungen',
  },
  {
    level: NaviLevel.SUFFICIENT,
    minPoints: 10,
    maxPoints: 14,
    description: 'Ausreichend – teilweise erfüllt',
  },
  {
    level: NaviLevel.GOOD,
    minPoints: 15,
    maxPoints: 19,
    description: 'Gut – Ziel erfüllt',
  },
  {
    level: NaviLevel.VERY_GOOD,
    minPoints: 20,
    maxPoints: 24,
    description: 'Sehr gut – Ziel übertroffen',
  },
  {
    level: NaviLevel.EXCELLENT,
    minPoints: 25,
    maxPoints: 30,
    description: 'Exzellent – deutlich übertroffen',
  },
];

@Table({
  modelName: 'NaviRatingScale',
  tableName: 'navi_rating_scales',
  schema: 'public',
  name: {
    singular: 'navi_rating_scale',
    plural: 'navi_rating_scales',
  },
})
export class NaviRatingScale extends Model<
  InferAttributes<NaviRatingScale>,
  InferCreationAttributes<NaviRatingScale>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare navi_rating_scale_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  /**
   * Calculate NAVI level based on points
   * @param points - Points scored (0-30)
   * @returns NAVI level (1-6)
   */
  static calculateLevel(points: number): NaviLevel {
    if (points < 0 || points > 30) {
      throw new Error('Points must be between 0 and 30');
    }

    const criteria = NAVI_RATING_CRITERIA.find(
      (c) => points >= c.minPoints && points <= c.maxPoints
    );

    return criteria ? criteria.level : NaviLevel.UNSUFFICIENT;
  }

  /**
   * Get level description based on points
   * @param points - Points scored (0-30)
   * @returns Level description
   */
  static getLevelDescription(points: number): string {
    const criteria = NAVI_RATING_CRITERIA.find(
      (c) => points >= c.minPoints && points <= c.maxPoints
    );

    return criteria ? criteria.description : 'Ungültige Punktzahl';
  }

  /**
   * Get all rating criteria
   * @returns Array of all rating criteria
   */
  static getRatingCriteria(): NaviRatingCriteria[] {
    return NAVI_RATING_CRITERIA;
  }

  /**
   * Validate if points are within valid range
   * @param points - Points to validate
   * @returns True if valid, false otherwise
   */
  static isValidPoints(points: number): boolean {
    return points >= 0 && points <= 30;
  }
} 