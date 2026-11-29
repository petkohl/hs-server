'use strict';

import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';

import { User } from '../user';

/**
 * Time Attendance Settings Model
 * Contains weekly hours and vacation days per employee
 */
@Table({
  schema: 'public',
  tableName: 'time_attendance_settings',
  modelName: 'time_attendance_settings',
  name: {
    singular: 'time_attendance_settings',
    plural: 'time_attendance_settings',
  },
})
export class TimeAttendanceSettings extends Model<
  InferAttributes<TimeAttendanceSettings>,
  InferCreationAttributes<TimeAttendanceSettings>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare time_attendance_settings_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, unique: true })
  declare user_id: number;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: false })
  declare weekly_hours: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare annual_vacation_days: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare current_year: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: NonAttribute<User>;
}

