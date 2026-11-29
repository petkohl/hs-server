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

import { Position } from './position';
import { User } from './user';

@Table({
  modelName: 'SuccessionPlan',
  tableName: 'succession_plans',
  schema: 'public',
  name: {
    singular: 'succession_plan',
    plural: 'succession_plans',
  },
})
export class SuccessionPlan extends Model<
  InferAttributes<SuccessionPlan>,
  InferCreationAttributes<SuccessionPlan>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare succession_plan_id: CreationOptional<number>;

  @ForeignKey(() => Position)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Position für die ein Nachfolger geplant wird',
  })
  declare position_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Kandidat für die Nachfolge',
  })
  declare candidate_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: 'Priorität des Kandidaten (1 = höchste Priorität)',
  })
  declare priority: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Begründung warum der Kandidat geeignet ist',
  })
  declare rationale: string | null;

  @Column({
    type: DataType.ENUM('READY_NOW', 'READY_1_2_YEARS', 'READY_3_5_YEARS'),
    allowNull: false,
    defaultValue: 'READY_1_2_YEARS',
    comment: 'Bereitschaft des Kandidaten',
  })
  declare readiness: 'READY_NOW' | 'READY_1_2_YEARS' | 'READY_3_5_YEARS';

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'HR Mitarbeiter der den Plan erstellt hat',
  })
  declare created_by_user_id: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => Position, 'position_id')
  declare position: NonAttribute<Position>;

  @BelongsTo(() => User, 'candidate_user_id')
  declare candidate: NonAttribute<User>;

  @BelongsTo(() => User, 'created_by_user_id')
  declare createdBy: NonAttribute<User>;
}

