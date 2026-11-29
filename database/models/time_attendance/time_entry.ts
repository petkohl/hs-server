'use strict';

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

import { User } from '../user';
import { AbsenceType } from './absence_type';

/**
 * Time Entry Model
 * Individual time entries per day
 */
@Table({
  schema: 'public',
  tableName: 'time_entries',
  modelName: 'time_entry',
  name: {
    singular: 'time_entry',
    plural: 'time_entries',
  },
})
export class TimeEntry extends Model<
  InferAttributes<TimeEntry>,
  InferCreationAttributes<TimeEntry>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare time_entry_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare entry_date: string;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: false })
  declare hours_worked: number;

  @Column({
    type: DataType.ENUM('work', 'absence'),
    allowNull: false,
    defaultValue: 'work',
  })
  declare entry_type: CreationOptional<'absence' | 'work'>;

  @ForeignKey(() => AbsenceType)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare absence_type_id?: number;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare notes?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: NonAttribute<User>;

  @BelongsTo(() => AbsenceType)
  declare absence_type?: NonAttribute<AbsenceType>;
}
