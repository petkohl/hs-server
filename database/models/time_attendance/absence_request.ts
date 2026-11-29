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
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { AbsenceRequestDate } from './absence_request_date';
import { AbsenceType } from './absence_type';

/**
 * Absence Request Model
 * Manages absence requests with approval workflow
 */
@Table({
  schema: 'public',
  tableName: 'absence_requests',
  modelName: 'absence_request',
  name: {
    singular: 'absence_request',
    plural: 'absence_requests',
  },
})
export class AbsenceRequest extends Model<
  InferAttributes<AbsenceRequest>,
  InferCreationAttributes<AbsenceRequest>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare absence_request_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @ForeignKey(() => AbsenceType)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare absence_type_id: number;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare start_date: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare end_date: string;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: false })
  declare days_count: number;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare reason?: string;

  @Column({
    type: DataType.ENUM('pending', 'approved', 'rejected'),
    allowNull: false,
    defaultValue: 'pending',
  })
  declare status: CreationOptional<'approved' | 'pending' | 'rejected'>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare manager_id?: number;

  @Column({ type: DataType.DATE, allowNull: true })
  declare manager_approved_at?: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare manager_rejected_at?: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare manager_rejection_reason?: string;

  @Column({ type: DataType.DATE, allowNull: true })
  declare hr_approved_at?: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare hr_rejected_at?: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare hr_rejection_reason?: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare approved_by_user_id?: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: NonAttribute<User>;

  @BelongsTo(() => User, 'manager_id')
  declare manager?: NonAttribute<User>;

  @BelongsTo(() => User, 'approved_by_user_id')
  declare approved_by?: NonAttribute<User>;

  @BelongsTo(() => AbsenceType)
  declare absence_type: NonAttribute<AbsenceType>;

  @HasMany(() => AbsenceRequestDate)
  declare dates: NonAttribute<AbsenceRequestDate[]>;
}
