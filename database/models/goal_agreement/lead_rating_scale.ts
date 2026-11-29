import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum LeadGoalAchievement {
  COMPLETELY_MISSED = 0, // 0% - Ziel komplett verfehlt
  EXACTLY_ACHIEVED = 100, // 100% - Ziel exakt erreicht
  EXTRAORDINARY = 250, // 250% - Außergewöhnliche Leistung
  FAR_EXCEEDED = 200, // 200% - Ziel weit übertroffen
  SIGNIFICANTLY_BELOW = 50, // 50% - Deutlich unter Ziel
  SIGNIFICANTLY_EXCEEDED = 150, // 150% - Ziel deutlich übertroffen
}

export interface LeadRatingCriteria {
  achievement: LeadGoalAchievement;
  description: string;
  percentage: number;
}

export const LEAD_RATING_CRITERIA: LeadRatingCriteria[] = [
  {
    achievement: LeadGoalAchievement.COMPLETELY_MISSED,
    percentage: 0,
    description: 'Ziel komplett verfehlt',
  },
  {
    achievement: LeadGoalAchievement.SIGNIFICANTLY_BELOW,
    percentage: 50,
    description: 'Deutlich unter Ziel',
  },
  {
    achievement: LeadGoalAchievement.EXACTLY_ACHIEVED,
    percentage: 100,
    description: 'Ziel exakt erreicht',
  },
  {
    achievement: LeadGoalAchievement.SIGNIFICANTLY_EXCEEDED,
    percentage: 150,
    description: 'Ziel deutlich übertroffen',
  },
  {
    achievement: LeadGoalAchievement.FAR_EXCEEDED,
    percentage: 200,
    description: 'Ziel weit übertroffen',
  },
  {
    achievement: LeadGoalAchievement.EXTRAORDINARY,
    percentage: 250,
    description: 'Außergewöhnliche Leistung',
  },
];

@Table({
  modelName: 'LeadRatingScale',
  tableName: 'lead_rating_scales',
  schema: 'public',
  name: {
    singular: 'lead_rating_scale',
    plural: 'lead_rating_scales',
  },
})
export class LeadRatingScale extends Model<
  InferAttributes<LeadRatingScale>,
  InferCreationAttributes<LeadRatingScale>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare lead_rating_scale_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  /**
   * Calculate LEAD achievement level based on percentage
   * @param percentage - Goal achievement percentage (0-250)
   * @returns LEAD achievement level
   */
  static calculateAchievementLevel(percentage: number): LeadGoalAchievement {
    if (percentage < 0 || percentage > 250) {
      throw new Error('Percentage must be between 0 and 250');
    }

    // Find the closest achievement level
    const criteria = LEAD_RATING_CRITERIA.reduce((closest, current) => {
      const closestDiff = Math.abs(closest.percentage - percentage);
      const currentDiff = Math.abs(current.percentage - percentage);
      return currentDiff < closestDiff ? current : closest;
    });

    return criteria.achievement;
  }

  /**
   * Get achievement description based on percentage
   * @param percentage - Goal achievement percentage (0-250)
   * @returns Achievement description
   */
  static getAchievementDescription(percentage: number): string {
    const criteria = LEAD_RATING_CRITERIA.find(
      (c) => c.percentage === this.calculateAchievementLevel(percentage)
    );

    return criteria ? criteria.description : 'Ungültige Prozentangabe';
  }

  /**
   * Get all rating criteria
   * @returns Array of all rating criteria
   */
  static getRatingCriteria(): LeadRatingCriteria[] {
    return LEAD_RATING_CRITERIA;
  }

  /**
   * Validate if percentage is within valid range
   * @param percentage - Percentage to validate
   * @returns True if valid, false otherwise
   */
  static isValidPercentage(percentage: number): boolean {
    return percentage >= 0 && percentage <= 250;
  }

  /**
   * Calculate performance score based on percentage
   * @param percentage - Goal achievement percentage
   * @returns Performance score (1-6 scale)
   */
  static calculatePerformanceScore(percentage: number): number {
    if (percentage <= 0) return 1; // Completely missed
    if (percentage <= 50) return 2; // Significantly below
    if (percentage <= 100) return 3; // Exactly achieved
    if (percentage <= 150) return 4; // Significantly exceeded
    if (percentage <= 200) return 5; // Far exceeded
    return 6; // Extraordinary
  }

  /**
   * Get performance level description
   * @param percentage - Goal achievement percentage
   * @returns Performance level description
   */
  static getPerformanceLevel(percentage: number): string {
    const score = this.calculatePerformanceScore(percentage);
    const levels = {
      1: 'Unzureichend',
      2: 'Schwach',
      3: 'Ausreichend',
      4: 'Gut',
      5: 'Sehr gut',
      6: 'Exzellent',
    };
    return levels[score as keyof typeof levels] || 'Unbekannt';
  }
} 