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

import { User } from '../user';
import { Agoal } from './agoal';
import { GoalAgreementInstance } from './goal_agreement_instance';
import { OKRObjective } from './okr_objective';

@Table({
  modelName: 'UserInstance',
  tableName: 'user_instances',
  schema: 'public',
  name: {
    singular: 'user_instance',
    plural: 'user_instances',
  },
})
export class UserInstance extends Model<
  InferAttributes<UserInstance>,
  InferCreationAttributes<UserInstance>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare user_instance_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare instance_id: number;

  @Column({
    type: DataType.ENUM(
      'PENDING',
      'IN_PROGRESS',
      'INTERIM_REVIEW',
      'FINAL_REVIEW',
      'COMPLETED'
    ),
    allowNull: false,
    defaultValue: 'PENDING',
  })
  declare status:
    | 'COMPLETED'
    | 'FINAL_REVIEW'
    | 'IN_PROGRESS'
    | 'INTERIM_REVIEW'
    | 'PENDING';

  @Column({ type: DataType.DATE, allowNull: true })
  declare started_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare completed_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare confirmed_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare interim_review_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare pip_created_at?: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare development_goals_text?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen
  @BelongsTo(() => User, 'user_id')
  declare user: NonAttribute<User>;

  @BelongsTo(() => GoalAgreementInstance, 'instance_id')
  declare instance: NonAttribute<GoalAgreementInstance>;

  @HasMany(() => Agoal, 'user_instance_id')
  declare goals: NonAttribute<Agoal[]>;

  @HasMany(() => OKRObjective, 'user_instance_id')
  declare okrObjectives: NonAttribute<OKRObjective[]>;
}
