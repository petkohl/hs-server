'use strict';

import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';

import { AbsenceRequest } from './absence_request';

/**
 * Absence Type Model
 * Master data for absence types (vacation, sick, wedding, etc.)
 */
@Table({
  schema: 'public',
  tableName: 'absence_types',
  modelName: 'absence_type',
  name: {
    singular: 'absence_type',
    plural: 'absence_types',
  },
})
export class AbsenceType extends Model<
  InferAttributes<AbsenceType>,
  InferCreationAttributes<AbsenceType>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare absence_type_id: CreationOptional<number>;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare key: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare name_de: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare name_en: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare requires_manager_approval: CreationOptional<boolean>;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare requires_hr_approval: CreationOptional<boolean>;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare deducts_from_vacation: CreationOptional<boolean>;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare is_active: CreationOptional<boolean>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @HasMany(() => AbsenceRequest)
  declare absence_requests: NonAttribute<AbsenceRequest[]>;
}

