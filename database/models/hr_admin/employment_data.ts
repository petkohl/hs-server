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

/**
 * Employment Data Model
 * Contains employment-related information
 */
@Table({
  schema: 'public',
  tableName: 'employment_data',
  modelName: 'employment_data',
  name: { singular: 'employment_data', plural: 'employment_data' },
})
export class EmploymentData extends Model<
  InferAttributes<EmploymentData>,
  InferCreationAttributes<EmploymentData>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare employment_data_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, unique: true })
  declare user_id: number;

  // Employee Identification
  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare employee_number: string;

  // Employment Period
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare start_date: string;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare end_date?: string;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare probation_end_date?: string;

  // Employment Type
  @Column({
    type: DataType.ENUM(
      'full_time',
      'part_time',
      'working_student',
      'intern',
      'apprentice',
      'freelancer',
      'mini_job',
      'midi_job'
    ),
    allowNull: false,
  })
  declare employment_type:
    | 'apprentice'
    | 'freelancer'
    | 'full_time'
    | 'intern'
    | 'midi_job'
    | 'mini_job'
    | 'part_time'
    | 'working_student';

  // Organizational Assignment
  @Column({ type: DataType.STRING, allowNull: false })
  declare department: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare cost_center?: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare supervisor_user_id?: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare position_title: string;

  // Work Location
  @Column({ type: DataType.STRING, allowNull: false })
  declare work_location: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare remote_work_percentage?: number;

  @Column({
    type: DataType.ENUM('office', 'remote', 'hybrid'),
    allowNull: false,
    defaultValue: 'office',
  })
  declare work_location_type: CreationOptional<'hybrid' | 'office' | 'remote'>;

  // Contract Status
  @Column({
    type: DataType.ENUM(
      'active',
      'probation',
      'notice_period',
      'terminated',
      'suspended',
      'parental_leave',
      'maternity_leave',
      'care_leave',
      'long_term_sick',
      'sabbatical',
      'pre_retirement_active',
      'pre_retirement_passive',
      'retired',
      'resigned_by_employee',
      'resigned_by_employer',
      'mutual_termination',
      'contract_expired',
      'deceased',
      'onboarding',
      'offboarding'
    ),
    allowNull: false,
    defaultValue: 'probation',
  })
  declare contract_status: CreationOptional<
    | 'active'
    | 'care_leave'
    | 'contract_expired'
    | 'deceased'
    | 'long_term_sick'
    | 'maternity_leave'
    | 'mutual_termination'
    | 'notice_period'
    | 'offboarding'
    | 'onboarding'
    | 'parental_leave'
    | 'pre_retirement_active'
    | 'pre_retirement_passive'
    | 'probation'
    | 'resigned_by_employee'
    | 'resigned_by_employer'
    | 'retired'
    | 'sabbatical'
    | 'suspended'
    | 'terminated'
  >;

  @Column({
    type: DataType.ENUM('permanent', 'fixed_term', 'freelance_contract'),
    allowNull: false,
    defaultValue: 'permanent',
  })
  declare contract_type: CreationOptional<
    'fixed_term' | 'freelance_contract' | 'permanent'
  >;

  // Disability Status
  @Column({ type: DataType.BOOLEAN, allowNull: true, defaultValue: false })
  declare disability_status?: boolean;

  @Column({ type: DataType.STRING, allowNull: true })
  declare degree_of_disability?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: User;

  @BelongsTo(() => User, 'supervisor_user_id')
  declare supervisor?: User;
}

