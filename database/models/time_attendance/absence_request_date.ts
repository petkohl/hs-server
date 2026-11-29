'use strict';

import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';

import { AbsenceRequest } from './absence_request';

/**
 * Absence Request Date Model
 * Individual days of an absence request
 */
@Table({
  schema: 'public',
  tableName: 'absence_request_dates',
  modelName: 'absence_request_date',
  name: {
    singular: 'absence_request_date',
    plural: 'absence_request_dates',
  },
})
export class AbsenceRequestDate extends Model<
  InferAttributes<AbsenceRequestDate>,
  InferCreationAttributes<AbsenceRequestDate>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare absence_request_date_id: CreationOptional<number>;

  @ForeignKey(() => AbsenceRequest)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare absence_request_id: number;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare date: string;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: false })
  declare hours: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => AbsenceRequest)
  declare absence_request: NonAttribute<AbsenceRequest>;
}

