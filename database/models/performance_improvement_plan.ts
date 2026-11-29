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
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from './user';

@Table({
  modelName: 'PerformanceImprovementPlan',
  tableName: 'performance_improvement_plans',
  schema: 'public',
  name: {
    singular: 'performance_improvement_plan',
    plural: 'performance_improvement_plans',
  },
})
export class PerformanceImprovementPlan extends Model<
  InferAttributes<PerformanceImprovementPlan>,
  InferCreationAttributes<PerformanceImprovementPlan>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare pip_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare employee_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare supervisor_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare department: string;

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
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare duration_days: number;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare background: string;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
  })
  declare performance_deficits: any; // Array of {area, observation, examples}

  @Column({
    type: DataType.JSONB,
    allowNull: false,
  })
  declare improvement_goals: any; // Array of {area, goal, criteria}

  @Column({
    type: DataType.JSONB,
    allowNull: false,
  })
  declare support_measures: any; // Array of {measure, description, frequency}

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare interim_review_date?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare final_review_date?: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare measurement_criteria?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare consequences: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare employee_signature_date?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare supervisor_signature_date?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare hr_signature_date?: Date;

  @Column({
    type: DataType.ENUM('DRAFT', 'ACTIVE', 'COMPLETED', 'TERMINATED'),
    allowNull: false,
    defaultValue: 'DRAFT',
  })
  declare status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'TERMINATED';

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen
  @BelongsTo(() => User, 'employee_id')
  declare employee: NonAttribute<User>;

  @BelongsTo(() => User, 'supervisor_id')
  declare supervisor: NonAttribute<User>;
} 