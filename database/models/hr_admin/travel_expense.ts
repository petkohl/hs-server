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
import { HRProcess } from './hr_process';

export type TransportationType =
  | 'company_car'
  | 'flight'
  | 'other'
  | 'private_car'
  | 'public_transport'
  | 'train';

/**
 * Travel Expense Model
 * Detailed travel expense reports
 */
@Table({
  schema: 'public',
  tableName: 'travel_expenses',
  modelName: 'travel_expense',
  name: { singular: 'travel_expense', plural: 'travel_expenses' },
})
export class TravelExpense extends Model<
  InferAttributes<TravelExpense>,
  InferCreationAttributes<TravelExpense>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare travel_expense_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  // Person
  @Column({ type: DataType.STRING, allowNull: false })
  declare employee_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare employee_number?: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare department: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare cost_center?: string;

  // Reisedaten
  @Column({ type: DataType.TEXT, allowNull: false })
  declare travel_purpose: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare travel_start_date: string;

  @Column({ type: DataType.TIME, allowNull: true })
  declare travel_start_time?: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare travel_end_date: string;

  @Column({ type: DataType.TIME, allowNull: true })
  declare travel_end_time?: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare departure_location: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare destination: string;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  declare travel_days: number;

  // Verkehrsmittel
  @Column({
    type: DataType.ENUM(
      'private_car',
      'company_car',
      'train',
      'flight',
      'public_transport',
      'other'
    ),
    allowNull: false,
  })
  declare transportation_type: TransportationType;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare kilometers?: number;

  @Column({ type: DataType.STRING, allowNull: true })
  declare route_from?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare route_to?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare license_plate?: string;

  // Übernachtung
  @Column({ type: DataType.STRING, allowNull: true })
  declare accommodation_location?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare accommodation_dates?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare cost_per_night?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare total_accommodation_cost?: number;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare accommodation_receipt: boolean;

  // Verpflegungspauschale
  @Column({ type: DataType.STRING, allowNull: true })
  declare daily_absence_duration?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare daily_allowance?: number;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare meal_reductions?: string;

  // Einzelkosten
  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare parking_fees?: number;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare parking_payment_date?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare parking_payment_method?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare parking_receipt_number?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare toll?: number;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare toll_payment_date?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare toll_payment_method?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare toll_receipt_number?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare taxi?: number;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare taxi_payment_date?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare taxi_payment_method?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare taxi_receipt_number?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare baggage?: number;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare baggage_payment_date?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare baggage_payment_method?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare baggage_receipt_number?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare phone_internet?: number;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare phone_internet_payment_date?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare phone_internet_payment_method?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare phone_internet_receipt_number?: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare other_expenses?: number;

  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare other_payment_date?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare other_payment_method?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare other_receipt_number?: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare other_description?: string;

  // Abrechnungssumme
  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare subtotal_transportation?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare subtotal_accommodation?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare subtotal_meals?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare subtotal_other?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false, defaultValue: 0 })
  declare total_amount: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare advance_payment?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare company_card_amount?: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false, defaultValue: 0 })
  declare reimbursement_amount: number;

  // Bestätigungen
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare expense_date: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare employee_signature?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare supervisor_approval?: string;

  // Steuerlich wichtig
  @Column({ type: DataType.STRING, allowNull: true })
  declare project?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare customer_number?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare cost_center_additional?: string;

  // Process relation
  @ForeignKey(() => HRProcess)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare related_process_id?: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: User;

  @BelongsTo(() => HRProcess, 'related_process_id')
  declare related_process?: HRProcess;
}
