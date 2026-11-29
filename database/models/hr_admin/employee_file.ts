'use strict';

import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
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

export type EmployeeFileCategory =
  | 'development'
  | 'employment'
  | 'family_life'
  | 'it_equipment'
  | 'personal_data'
  | 'time_absence';

/**
 * Employee File Model
 * Central document storage for employees
 */
@Table({
  schema: 'public',
  tableName: 'employee_files',
  modelName: 'employee_file',
  name: { singular: 'employee_file', plural: 'employee_files' },
})
export class EmployeeFile extends Model<
  InferAttributes<EmployeeFile>,
  InferCreationAttributes<EmployeeFile>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare file_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @Column({
    type: DataType.ENUM(
      'personal_data',
      'family_life',
      'employment',
      'time_absence',
      'development',
      'it_equipment'
    ),
    allowNull: false,
  })
  declare category: EmployeeFileCategory;

  @Column({ type: DataType.STRING, allowNull: true })
  declare document_type?: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare title: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare file_path: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare file_size?: number;

  @Column({ type: DataType.STRING, allowNull: true })
  declare mime_type?: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare uploaded_by_user_id: number;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
    defaultValue: [],
  })
  declare tags?: string[];

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare related_process_id?: number;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare description?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User, 'user_id')
  declare user: User;

  @BelongsTo(() => User, 'uploaded_by_user_id')
  declare uploaded_by: User;
}
