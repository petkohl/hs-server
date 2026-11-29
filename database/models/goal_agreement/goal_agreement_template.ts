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
import { CompassRatingScale } from './compass_rating_scale';
import { GoalAgreementInstance } from './goal_agreement_instance';
import { LeadRatingScale } from './lead_rating_scale';
import { NaviRatingScale } from './navi_rating_scale';

export enum RatingScaleType {
  COMPASS = 'COMPASS',
  LEAD = 'LEAD',
  NAVI = 'NAVI',
  OKR = 'OKR',
}

export enum TemplateStatus {
  ACTIVATED = 'ACTIVATED',
  COMPLETED = 'COMPLETED',
  CONFIGURED = 'CONFIGURED',
}

export enum InheritanceMode {
  MERGE = 'merge',
  OVERRIDE = 'override',
}

export enum LevelOperator {
  EXACT = 'exact',
  MAX = 'max',
  MIN = 'min',
  RANGE = 'range',
}

@Table({
  modelName: 'GoalAgreementTemplate',
  tableName: 'goal_agreement_templates',
  schema: 'public',
  name: {
    singular: 'goal_agreement_template',
    plural: 'goal_agreement_templates',
  },
})
export class GoalAgreementTemplate extends Model<
  InferAttributes<GoalAgreementTemplate>,
  InferCreationAttributes<GoalAgreementTemplate>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare template_id: CreationOptional<number>;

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
  declare development_goals_text: null | string;

  @Column({
    type: DataType.ENUM(...Object.values(RatingScaleType)),
    allowNull: false,
  })
  declare rating_scale_type: RatingScaleType;

  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare company_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment:
      'Maximale Anzahl von Zielen die pro User definiert werden können (vom Frontend gesetzt)',
  })
  declare max_goals: number;

  @Column({
    type: DataType.ENUM(...Object.values(TemplateStatus)),
    allowNull: false,
    defaultValue: TemplateStatus.CONFIGURED,
  })
  declare status: TemplateStatus;

  // Inheritance Support
  @ForeignKey(() => GoalAgreementTemplate)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare inherits_from_template_id?: CreationOptional<number> | null;

  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 1, // System-Company
  })
  declare inherits_from_company_id?: CreationOptional<number> | null;

  // Level Support
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare target_level?: CreationOptional<number> | null;

  @Column({
    type: DataType.ENUM(...Object.values(LevelOperator)),
    allowNull: true,
    defaultValue: LevelOperator.EXACT,
  })
  declare target_level_operator?: CreationOptional<LevelOperator>;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare target_level_max?: CreationOptional<number> | null;

  // Inheritance Configuration
  @Column({
    type: DataType.ENUM(...Object.values(InheritanceMode)),
    allowNull: true,
    defaultValue: InheritanceMode.MERGE,
  })
  declare inheritance_mode?: CreationOptional<InheritanceMode>;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  declare overrides?: CreationOptional<Record<string, any>> | null;

  @Column({
    type: DataType.STRING(10),
    allowNull: true,
    defaultValue: '1.0',
  })
  declare schema_version?: CreationOptional<string>;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  declare template_key?: CreationOptional<string> | null;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_default: CreationOptional<boolean>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Company, 'company_id')
  declare company: NonAttribute<Company>;

  @BelongsTo(() => Company, 'inherits_from_company_id')
  declare parentCompany?: NonAttribute<Company>;

  @BelongsTo(() => GoalAgreementTemplate, 'inherits_from_template_id')
  declare parentTemplate?: NonAttribute<GoalAgreementTemplate>;

  @HasMany(() => GoalAgreementInstance, 'template_id')
  declare instances: NonAttribute<GoalAgreementInstance[]>;
}
