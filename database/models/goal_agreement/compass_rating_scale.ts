import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum CompassLevel {
  AUF_DEM_WEG = 3, // 3 Punkte
  EXZELLENT = 10, // 10 Punkte
  GUT_GELUNGEN = 7, // 7 Punkte
  HERAUSRAGEND = 9, // 9 Punkte
  IN_ENTWICKLUNG = 2, // 2 Punkte
  NOCH_POTENZIAL = 1, // 1 Punkt
  ORDENTLICH = 6, // 6 Punkte
  SEHR_GUT_UMGESETZT = 8, // 8 Punkte
  SOLIDE_BASIS = 5, // 5 Punkte
  TEILWEISE_GELUNGEN = 4, // 4 Punkte
}

export interface CompassRatingCriteria {
  description: string;
  level: CompassLevel;
  points: number;
  rating: string;
}

export const COMPASS_RATING_CRITERIA: CompassRatingCriteria[] = [
  {
    level: CompassLevel.NOCH_POTENZIAL,
    points: 1,
    rating: 'Noch Potenzial',
    description: 'Ziel wurde nicht erreicht, Lernfelder vorhanden',
  },
  {
    level: CompassLevel.IN_ENTWICKLUNG,
    points: 2,
    rating: 'In Entwicklung',
    description: 'Erste Schritte gemacht, noch deutlicher Verbesserungsbedarf',
  },
  {
    level: CompassLevel.AUF_DEM_WEG,
    points: 3,
    rating: 'Auf dem Weg',
    description: 'Ansätze sichtbar, Zielerreichung bleibt aus',
  },
  {
    level: CompassLevel.TEILWEISE_GELUNGEN,
    points: 4,
    rating: 'Teilweise gelungen',
    description: 'Ziel zum Teil erreicht, mit Verbesserungspotenzial',
  },
  {
    level: CompassLevel.SOLIDE_BASIS,
    points: 5,
    rating: 'Solide Basis',
    description: 'Anforderungen grundsätzlich erfüllt, Luft nach oben',
  },
  {
    level: CompassLevel.ORDENTLICH,
    points: 6,
    rating: 'Ordentlich',
    description: 'Ziel erreicht, in stabiler Qualität',
  },
  {
    level: CompassLevel.GUT_GELUNGEN,
    points: 7,
    rating: 'Gut gelungen',
    description: 'Ziel sicher erreicht, zuverlässige Umsetzung',
  },
  {
    level: CompassLevel.SEHR_GUT_UMGESETZT,
    points: 8,
    rating: 'Sehr gut umgesetzt',
    description: 'Ziel übertroffen, engagierte Leistung',
  },
  {
    level: CompassLevel.HERAUSRAGEND,
    points: 9,
    rating: 'Herausragend',
    description: 'Ziel deutlich übertroffen, sehr hoher Einsatz',
  },
  {
    level: CompassLevel.EXZELLENT,
    points: 10,
    rating: 'Exzellent',
    description: 'Ziel außergewöhnlich erreicht, inspirierendes Vorbild',
  },
];

@Table({
  modelName: 'CompassRatingScale',
  tableName: 'compass_rating_scales',
  schema: 'public',
  name: {
    singular: 'compass_rating_scale',
    plural: 'compass_rating_scales',
  },
})
export class CompassRatingScale extends Model<
  InferAttributes<CompassRatingScale>,
  InferCreationAttributes<CompassRatingScale>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare compass_rating_scale_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    unique: true,
  })
  declare point: number;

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

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  /**
   * Calculate COMPASS level based on points
   * @param points - Points scored (1-10)
   * @returns COMPASS level (1-10)
   */
  static calculateLevel(points: number): CompassLevel {
    if (points < 1 || points > 10) {
      throw new Error('Points must be between 1 and 10');
    }

    const criteria = COMPASS_RATING_CRITERIA.find((c) => c.points === points);

    return criteria ? criteria.level : CompassLevel.NOCH_POTENZIAL;
  }

  /**
   * Get level description based on points
   * @param points - Points scored (1-10)
   * @returns Level description
   */
  static getLevelDescription(points: number): string {
    const criteria = COMPASS_RATING_CRITERIA.find((c) => c.points === points);

    return criteria ? criteria.description : 'Ungültige Punktzahl';
  }

  /**
   * Get rating name based on points
   * @param points - Points scored (1-10)
   * @returns Rating name
   */
  static getRatingName(points: number): string {
    const criteria = COMPASS_RATING_CRITERIA.find((c) => c.points === points);

    return criteria ? criteria.rating : 'Ungültige Punktzahl';
  }

  /**
   * Get all rating criteria
   * @returns Array of all rating criteria
   */
  static getRatingCriteria(): CompassRatingCriteria[] {
    return COMPASS_RATING_CRITERIA;
  }

  /**
   * Validate if points are within valid range
   * @param points - Points to validate
   * @returns True if valid, false otherwise
   */
  static isValidPoints(points: number): boolean {
    return points >= 1 && points <= 10;
  }

  /**
   * Get criteria by level
   * @param level - COMPASS level
   * @returns Rating criteria for the level
   */
  static getCriteriaByLevel(
    level: CompassLevel
  ): CompassRatingCriteria | undefined {
    return COMPASS_RATING_CRITERIA.find((c) => c.level === level);
  }
}

