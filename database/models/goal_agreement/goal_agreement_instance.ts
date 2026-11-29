import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { Company } from '../company';
import { Agoal } from './agoal';
import {
  COMPASS_RATING_CRITERIA,
  CompassRatingScale,
} from './compass_rating_scale';
import { GoalAgreementTemplate } from './goal_agreement_template';
import { RatingScaleType } from './goal_agreement_template';
import { LEAD_RATING_CRITERIA, LeadRatingScale } from './lead_rating_scale';
import { NAVI_RATING_CRITERIA, NaviRatingScale } from './navi_rating_scale';
import { OKR_RATING_CRITERIA, OKRRatingScale } from './okr_rating_scale';
import { UserInstance } from './user_instance';

@Table({
  modelName: 'GoalAgreementInstance',
  tableName: 'goal_agreement_instances',
  schema: 'public',
  name: {
    singular: 'goal_agreement_instance',
    plural: 'goal_agreement_instances',
  },
})
export class GoalAgreementInstance extends Model<
  InferAttributes<GoalAgreementInstance>,
  InferCreationAttributes<GoalAgreementInstance>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare instance_id: CreationOptional<number>;

  @ForeignKey(() => GoalAgreementTemplate)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare template_id: number;

  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare company_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare title: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  declare year: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  declare start_date: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  declare end_date: Date;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare development_goals: boolean;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare development_goals_text: string | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment:
      'Maximale Anzahl von Zielen die pro User definiert werden können (vom Template übernommen)',
  })
  declare max_goals: number;

  @Column({
    type: DataType.ENUM('COMPASS', 'LEAD', 'NAVI', 'OKR'),
    allowNull: false,
    comment: 'Typ der Rating Scale für polymorphe Beziehung',
  })
  declare rating_scale_type: RatingScaleType;

  @Column({
    type: DataType.ENUM('ACTIVE', 'COMPLETED'),
    allowNull: false,
    defaultValue: 'ACTIVE',
  })
  declare status: 'ACTIVE' | 'COMPLETED';

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare activated_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare completed_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen
  @BelongsTo(() => GoalAgreementTemplate, 'template_id')
  declare template: NonAttribute<GoalAgreementTemplate>;

  @BelongsTo(() => Company, 'company_id')
  declare company: NonAttribute<Company>;

  // Keine direkte Beziehung zu Agoal, da Agoal über UserInstance verbunden ist
  // @HasMany(() => Agoal, 'instance_id') - Diese Beziehung existiert nicht!

  @HasMany(() => UserInstance, 'instance_id')
  declare userInstances: NonAttribute<UserInstance[]>;

  /**
   * Get rating criteria based on the rating scale type
   * @returns Rating criteria array or null
   */
  getRatingCriteria(): any[] | null {
    if (!this.rating_scale_type) {
      return null;
    }

    switch (this.rating_scale_type) {
      case RatingScaleType.COMPASS:
        return COMPASS_RATING_CRITERIA;
      case RatingScaleType.LEAD:
        return LEAD_RATING_CRITERIA;
      case RatingScaleType.NAVI:
        return NAVI_RATING_CRITERIA;
      case RatingScaleType.OKR:
        return OKR_RATING_CRITERIA;
      default:
        return null;
    }
  }

  /**
   * Check if the maximum number of goals has been reached for a user instance
   * @param userInstanceId The user instance ID
   * @returns True if max goals reached, false otherwise
   */
  async isMaxGoalsReachedForUser(userInstanceId: number): Promise<boolean> {
    if (!this.max_goals) {
      return false; // No limit set
    }

    const goalCount = await Agoal.count({
      where: { user_instance_id: userInstanceId },
    });

    return goalCount >= this.max_goals;
  }

  /**
   * Get the current number of goals for a user instance
   * @param userInstanceId The user instance ID
   * @returns Number of goals
   */
  async getGoalCountForUser(userInstanceId: number): Promise<number> {
    return await Agoal.count({
      where: { user_instance_id: userInstanceId },
    });
  }

  /**
   * Get remaining goal slots for a user instance
   * @param userInstanceId The user instance ID
   * @returns Number of remaining goal slots, or null if no limit
   */
  async getRemainingGoalSlotsForUser(
    userInstanceId: number
  ): Promise<null | number> {
    if (!this.max_goals) {
      return null; // No limit
    }

    const currentCount = await this.getGoalCountForUser(userInstanceId);
    return Math.max(0, this.max_goals - currentCount);
  }

  /**
   * Validate if a new goal can be added for a user instance
   * @param userInstanceId The user instance ID
   * @returns True if goal can be added, false otherwise
   */
  async canAddGoalForUser(userInstanceId: number): Promise<boolean> {
    if (!this.max_goals) {
      return true; // No limit
    }

    const currentCount = await this.getGoalCountForUser(userInstanceId);
    return currentCount < this.max_goals;
  }
}
