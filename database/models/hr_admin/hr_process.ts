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

export type HRProcessType =
  // Personal Data
  | 'access_card'
  | 'address_change'
  | 'adoption_foster_child'
  | 'bank_account_change'
  | 'bav'
  | 'bonus_premium'
  | 'care_family_member'
  | 'care_leave'
  | 'certificate_creation'
  | 'certificates'
  // Family & Life Events
  | 'child_birth'
  | 'company_car'
  | 'contract_change'
  | 'contract_extension'
  | 'contract_signature'
  | 'death_family_member'
  | 'disability_status'
  | 'divorce'
  | 'driver_license_change'
  // Employment & Contract
  | 'emergency_contact_change'
  | 'employment_certificate'
  | 'employment_start'
  | 'exit'
  | 'expenses'
  | 'goal_agreement'
  | 'health_insurance_change'
  | 'homeoffice_status'
  | 'job_ticket'
  // Time & Absence
  | 'laptop_phone'
  | 'license_check'
  | 'long_term_illness'
  | 'marriage'
  | 'maternity_protection'
  | 'name_change'
  | 'nationality_change'
  | 'one_time_payment'
  | 'parental_leave_request'
  // Compensation & Benefits
  | 'part_time_after_parental_leave'
  | 'part_time_full_time_change'
  | 'payslip'
  | 'performance_review'
  | 'pregnancy_notification'
  | 'preventive_care'
  | 'probation_end'
  | 'promotion'
  // Development & Disciplinary
  | 'religion_change'
  | 'sabbatical'
  | 'salary_increase'
  | 'sickness'
  // IT & Equipment
  | 'software_access'
  | 'special_leave'
  | 'tax_class_change'
  | 'termination'
  // Document Events
  | 'training'
  | 'transfer'
  | 'travel_expense'
  | 'vacation'
  | 'warning'
  // Legacy
  | 'work_accident'
  | 'workplace_change';

export type HRProcessStatus =
  | 'approved'
  | 'completed'
  | 'draft'
  | 'pending'
  | 'rejected';

/**
 * HR Process Model
 * Workflow management for HR processes
 */
@Table({
  schema: 'public',
  tableName: 'hr_processes',
  modelName: 'hr_process',
  name: { singular: 'hr_process', plural: 'hr_processes' },
})
export class HRProcess extends Model<
  InferAttributes<HRProcess>,
  InferCreationAttributes<HRProcess>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare process_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment:
      'Type of HR process - using STRING instead of ENUM to allow dynamic extension',
  })
  declare process_type: HRProcessType;

  @Column({
    type: DataType.ENUM(
      'draft',
      'pending',
      'approved',
      'rejected',
      'completed'
    ),
    allowNull: false,
    defaultValue: 'draft',
  })
  declare status: HRProcessStatus;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare initiated_by_user_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare approved_by_user_id?: number;

  @Column({ type: DataType.DATE, allowNull: true })
  declare approval_date?: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare rejection_reason?: string;

  @Column({ type: DataType.JSONB, allowNull: true })
  declare process_data?: Record<string, any>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare current_approver_user_id?: number;

  @Column({ type: DataType.DATE, allowNull: true })
  declare start_date?: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare end_date?: Date;

  @Column({ type: DataType.JSONB, allowNull: true })
  declare details?: Record<string, any>;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare notes?: string;

  @Column({ type: DataType.JSONB, allowNull: true, defaultValue: [] })
  declare notified_roles?: string[];

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare payroll_exported: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  declare payroll_exported_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User, 'user_id')
  declare user: User;

  @BelongsTo(() => User, 'initiated_by_user_id')
  declare initiated_by: User;

  @BelongsTo(() => User, 'approved_by_user_id')
  declare approved_by?: User;

  @BelongsTo(() => User, 'current_approver_user_id')
  declare current_approver?: User;
}
