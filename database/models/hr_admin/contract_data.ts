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
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';

/**
 * Contract Data Model
 * Contains contract and compensation details
 */
@Table({
  schema: 'public',
  tableName: 'contract_data',
  modelName: 'contract_data',
  name: { singular: 'contract_data', plural: 'contract_data' },
})
export class ContractData extends Model<
  InferAttributes<ContractData>,
  InferCreationAttributes<ContractData>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare contract_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  // Contract Period
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare contract_start_date: string;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare contract_end_date?: string;

  // Working Hours Model
  @Column({
    type: DataType.ENUM('fixed', 'flextime', 'trust_based', 'shift_work', 'part_time'),
    allowNull: false,
  })
  declare working_hours_model:
    | 'fixed'
    | 'flextime'
    | 'trust_based'
    | 'shift_work'
    | 'part_time';

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: false })
  declare weekly_hours: number;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare daily_hours?: number;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare flexible_hours: CreationOptional<boolean>;

  // Compensation Structure
  @Column({
    type: DataType.ENUM('salary', 'hourly', 'bonus_based'),
    allowNull: false,
  })
  declare compensation_type: 'salary' | 'hourly' | 'bonus_based';

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare annual_salary?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare hourly_rate?: number;

  @Column({ type: DataType.STRING(3), allowNull: false, defaultValue: 'EUR' })
  declare currency: CreationOptional<string>;

  // Bonus Models
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare bonus_eligible: CreationOptional<boolean>;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare bonus_percentage?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare bonus_target_amount?: number;

  // Additional Agreements
  @Column({ type: DataType.STRING, allowNull: true })
  declare collective_agreement?: string;

  @Column({ type: DataType.ARRAY(DataType.STRING), allowNull: true })
  declare special_agreements?: string[];

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare has_nda: CreationOptional<boolean>;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare has_non_compete: CreationOptional<boolean>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: User;

  @HasMany(() => SalaryHistoryEntry)
  declare salary_history: SalaryHistoryEntry[];

  @HasMany(() => ContractDocument)
  declare contract_documents: ContractDocument[];
}

/**
 * Salary History Entry Model
 */
@Table({
  schema: 'public',
  tableName: 'salary_history',
  modelName: 'salary_history',
  name: { singular: 'salary_history', plural: 'salary_history' },
})
export class SalaryHistoryEntry extends Model<
  InferAttributes<SalaryHistoryEntry>,
  InferCreationAttributes<SalaryHistoryEntry>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare salary_history_id: CreationOptional<number>;

  @ForeignKey(() => ContractData)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare contract_id: number;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare effective_date: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare annual_salary?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare hourly_rate?: number;

  @Column({
    type: DataType.ENUM(
      'annual_increase',
      'promotion',
      'market_adjustment',
      'performance',
      'other'
    ),
    allowNull: false,
  })
  declare change_reason:
    | 'annual_increase'
    | 'promotion'
    | 'market_adjustment'
    | 'performance'
    | 'other';

  @Column({ type: DataType.TEXT, allowNull: true })
  declare notes?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => ContractData)
  declare contract: ContractData;
}

/**
 * Contract Document Model
 */
@Table({
  schema: 'public',
  tableName: 'contract_documents',
  modelName: 'contract_document',
  name: { singular: 'contract_document', plural: 'contract_documents' },
})
export class ContractDocument extends Model<
  InferAttributes<ContractDocument>,
  InferCreationAttributes<ContractDocument>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare document_id: CreationOptional<number>;

  @ForeignKey(() => ContractData)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare contract_id: number;

  @Column({
    type: DataType.ENUM(
      'employment_contract',
      'amendment',
      'collective_agreement',
      'nda',
      'non_compete',
      'benefits_agreement',
      'other'
    ),
    allowNull: false,
  })
  declare document_type:
    | 'employment_contract'
    | 'amendment'
    | 'collective_agreement'
    | 'nda'
    | 'non_compete'
    | 'benefits_agreement'
    | 'other';

  @Column({ type: DataType.STRING, allowNull: false })
  declare document_name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare file_path: string;

  @Column({ type: DataType.DATE, allowNull: false })
  declare upload_date: CreationOptional<Date>;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare signed: CreationOptional<boolean>;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare signature_date?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => ContractData)
  declare contract: ContractData;
}

