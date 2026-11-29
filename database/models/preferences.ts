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
  DefaultScope,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from './user';

@DefaultScope(() => ({
  attributes: { exclude: ['created_at', 'updated_at'] },
}))
@Table({
  schema: 'public',
  tableName: 'preferences',
  modelName: 'preferences',
  name: { singular: 'preferences', plural: 'preferences' },
})
export class Preferences extends Model<
  InferAttributes<Preferences>,
  InferCreationAttributes<Preferences>
> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  declare preferences_id: CreationOptional<number>;

  @Column({ type: DataType.STRING, allowNull: false })
  declare theme: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare language: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare left_drawer: string;

  @Column({ type: DataType.BOOLEAN, allowNull: false })
  declare show_help: boolean;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
    comment: 'User-defined weights for job matching algorithm',
  })
  declare matching_weights?: {
    // Individual skill weights from user's profile
    skillWeights?: Array<{ skill_id: number; skill_title: string; weight: number }>;
    // Individual job position weights from user's CV
    jobPositionWeights?: Array<{ cv_position_id: number; position_title: string; weight: number }>;
    // Important keywords/phrases that should be in job postings
    importantKeywords?: string[];
    // Exclusion keywords/phrases that should NOT be in job postings
    exclusionKeywords?: string[];
  };

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => User)
  declare user: NonAttribute<User>;
}
