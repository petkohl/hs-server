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
 * Emergency Contact Model
 */
@Table({
  schema: 'public',
  tableName: 'emergency_contacts',
  modelName: 'emergency_contact',
  name: { singular: 'emergency_contact', plural: 'emergency_contacts' },
})
export class EmergencyContact extends Model<
  InferAttributes<EmergencyContact>,
  InferCreationAttributes<EmergencyContact>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare emergency_contact_id: CreationOptional<number>;

  @ForeignKey(() => PersonalData)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare personal_data_id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare relationship: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare phone: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare email?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => PersonalData)
  declare personal_data: PersonalData;
}

/**
 * Child Model (for Kindergeld eligibility)
 */
@Table({
  schema: 'public',
  tableName: 'children',
  modelName: 'child',
  name: { singular: 'child', plural: 'children' },
})
export class Child extends Model<
  InferAttributes<Child>,
  InferCreationAttributes<Child>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare child_id: CreationOptional<number>;

  @ForeignKey(() => PersonalData)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare personal_data_id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare name: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare date_of_birth: string;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare eligible_for_benefits: CreationOptional<boolean>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => PersonalData)
  declare personal_data: PersonalData;
}

/**
 * Personal Data Model
 * Contains personal and demographic information
 */
@Table({
  schema: 'public',
  tableName: 'personal_data',
  modelName: 'personal_data',
  name: { singular: 'personal_data', plural: 'personal_data' },
})
export class PersonalData extends Model<
  InferAttributes<PersonalData>,
  InferCreationAttributes<PersonalData>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare personal_data_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, unique: true })
  declare user_id: number;

  // Basic Information
  @Column({ type: DataType.STRING, allowNull: false })
  declare first_name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare last_name: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare date_of_birth: string;

  @Column({
    type: DataType.ENUM('male', 'female', 'diverse', 'prefer_not_to_say'),
    allowNull: false,
  })
  declare gender: 'diverse' | 'female' | 'male' | 'prefer_not_to_say';

  @Column({ type: DataType.STRING, allowNull: false })
  declare nationality: string;

  // Address Information
  @Column({ type: DataType.STRING, allowNull: false })
  declare street: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare house_number: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare postal_code: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare city: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare country: string;

  // Contact Information
  @Column({ type: DataType.STRING, allowNull: false })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare phone: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare mobile?: string;

  // Tax & Social Security
  @Column({ type: DataType.STRING, allowNull: true })
  declare tax_id?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare social_security_number?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare bank_account?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare tax_class?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare religion?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare health_insurance?: string;

  @Column({ type: DataType.BOOLEAN, allowNull: true, defaultValue: false })
  declare driver_license?: boolean;

  // Family Status
  @Column({
    type: DataType.ENUM(
      'single',
      'married',
      'divorced',
      'widowed',
      'partnership'
    ),
    allowNull: false,
  })
  declare marital_status:
    | 'divorced'
    | 'married'
    | 'partnership'
    | 'single'
    | 'widowed';

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare number_of_children?: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => User)
  declare user: User;

  @HasMany(() => EmergencyContact)
  declare emergency_contacts: EmergencyContact[];

  @HasMany(() => Child)
  declare children: Child[];
}

