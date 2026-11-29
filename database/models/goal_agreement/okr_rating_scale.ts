import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum OKRProgressLevel {
  EXCEEDED = 110, // 110% - Ziel übertroffen
  FULLY_ACHIEVED = 100, // 100% - Vollständig erreicht
  MINIMAL_PROGRESS = 25, // 25% - Minimaler Fortschritt
  MOSTLY_ACHIEVED = 75, // 75% - Größtenteils erreicht
  NOT_STARTED = 0, // 0% - Nicht begonnen
  PARTIAL_PROGRESS = 50, // 50% - Teilweise erreicht
}

export interface OKRRatingCriteria {
  description: string;
  level: OKRProgressLevel;
  percentage: number;
  points: number;
  rating: string;
}

export const OKR_RATING_CRITERIA: OKRRatingCriteria[] = [
  {
    level: OKRProgressLevel.NOT_STARTED,
    percentage: 0,
    rating: 'Nicht begonnen',
    description: 'Keine Fortschritte erkennbar',
    points: 0,
  },
  {
    level: OKRProgressLevel.MINIMAL_PROGRESS,
    percentage: 25,
    rating: 'Minimaler Fortschritt',
    description: 'Erste Schritte gemacht, noch viel zu tun',
    points: 1,
  },
  {
    level: OKRProgressLevel.PARTIAL_PROGRESS,
    percentage: 50,
    rating: 'Teilweise erreicht',
    description: 'Hälfte des Ziels erreicht',
    points: 2,
  },
  {
    level: OKRProgressLevel.MOSTLY_ACHIEVED,
    percentage: 75,
    rating: 'Größtenteils erreicht',
    description: 'Ziel fast erreicht, kleiner Feinschliff nötig',
    points: 3,
  },
  {
    level: OKRProgressLevel.FULLY_ACHIEVED,
    percentage: 100,
    rating: 'Vollständig erreicht',
    description: 'Ziel exakt erreicht',
    points: 4,
  },
  {
    level: OKRProgressLevel.EXCEEDED,
    percentage: 110,
    rating: 'Ziel übertroffen',
    description: 'Ziel übertroffen - außergewöhnliche Leistung',
    points: 5,
  },
];

@Table({
  modelName: 'OKRRatingScale',
  tableName: 'okr_rating_scales',
  schema: 'public',
  name: {
    singular: 'okr_rating_scale',
    plural: 'okr_rating_scales',
  },
})
export class OKRRatingScale extends Model<
  InferAttributes<OKRRatingScale>,
  InferCreationAttributes<OKRRatingScale>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare okr_rating_scale_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    unique: true,
  })
  declare percentage: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare rating: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare description: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare points: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  /**
   * Calculate OKR progress level based on percentage
   * @param percentage - Progress percentage (0-110)
   * @returns OKR progress level
   */
  static calculateProgressLevel(percentage: number): OKRProgressLevel {
    if (percentage < 0 || percentage > 110) {
      throw new Error('Percentage must be between 0 and 110');
    }

    // Find the closest progress level
    const criteria = OKR_RATING_CRITERIA.reduce((closest, current) => {
      const closestDiff = Math.abs(closest.percentage - percentage);
      const currentDiff = Math.abs(current.percentage - percentage);
      return currentDiff < closestDiff ? current : closest;
    });

    return criteria.level;
  }

  /**
   * Get progress description based on percentage
   * @param percentage - Progress percentage (0-110)
   * @returns Progress description
   */
  static getProgressDescription(percentage: number): string {
    const criteria = OKR_RATING_CRITERIA.find(
      (c) => c.percentage === this.calculateProgressLevel(percentage)
    );

    return criteria ? criteria.description : 'Ungültige Prozentangabe';
  }

  /**
   * Get rating name based on percentage
   * @param percentage - Progress percentage (0-110)
   * @returns Rating name
   */
  static getRatingName(percentage: number): string {
    const criteria = OKR_RATING_CRITERIA.find(
      (c) => c.percentage === this.calculateProgressLevel(percentage)
    );

    return criteria ? criteria.rating : 'Ungültige Prozentangabe';
  }

  /**
   * Get all rating criteria
   * @returns Array of all rating criteria
   */
  static getRatingCriteria(): OKRRatingCriteria[] {
    return OKR_RATING_CRITERIA;
  }

  /**
   * Validate if percentage is within valid range
   * @param percentage - Percentage to validate
   * @returns True if valid, false otherwise
   */
  static isValidPercentage(percentage: number): boolean {
    return percentage >= 0 && percentage <= 110;
  }

  /**
   * Calculate performance score based on percentage
   * @param percentage - Progress percentage
   * @returns Performance score (0-5 scale)
   */
  static calculatePerformanceScore(percentage: number): number {
    const criteria = OKR_RATING_CRITERIA.find(
      (c) => c.percentage === this.calculateProgressLevel(percentage)
    );
    return criteria ? criteria.points : 0;
  }

  /**
   * Get criteria by level
   * @param level - OKR progress level
   * @returns Rating criteria for the level
   */
  static getCriteriaByLevel(
    level: OKRProgressLevel
  ): OKRRatingCriteria | undefined {
    return OKR_RATING_CRITERIA.find((c) => c.level === level);
  }

  /**
   * Get average progress from multiple objectives/key results
   * @param percentages - Array of progress percentages
   * @returns Average progress percentage
   */
  static calculateAverageProgress(percentages: number[]): number {
    if (percentages.length === 0) return 0;

    const validPercentages = percentages.filter((p) =>
      this.isValidPercentage(p)
    );

    if (validPercentages.length === 0) return 0;

    const sum = validPercentages.reduce((acc, curr) => acc + curr, 0);
    return Math.round(sum / validPercentages.length);
  }
}
