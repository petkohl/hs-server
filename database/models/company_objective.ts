'use strict';

import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

import {
  Column,
  DataType,
  DefaultScope,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

@DefaultScope(() => ({
  attributes: { exclude: ['created_at', 'updated_at'] },
}))
@Scopes(() => ({
  byYear: (year: number) => ({
    where: { year },
  }),
  byCategory: (category: string) => ({
    where: { category },
  }),
  global: {
    where: { company_id: 0 },
  },
  companySpecific: (companyId: number) => ({
    where: { company_id: companyId },
  }),
  active: {
    where: { is_active: true },
  },
}))
@Table({
  schema: 'public',
  tableName: 'company_objectives',
  modelName: 'company_objective',
  name: { singular: 'company_objective', plural: 'company_objectives' },
  indexes: [
    {
      fields: ['company_id', 'year'],
      name: 'company_objectives_company_year_idx',
    },
    {
      fields: ['year'],
      name: 'company_objectives_year_idx',
    },
    {
      fields: ['category'],
      name: 'company_objectives_category_idx',
    },
    {
      fields: ['company_id'],
      name: 'company_objectives_company_idx',
    },
  ],
})
export class CompanyObjective extends Model<
  InferAttributes<CompanyObjective>,
  InferCreationAttributes<CompanyObjective>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare objective_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0, // 0 = global objective, >0 = company-specific
    comment:
      '0 for global objectives, company_id for company-specific objectives',
  })
  declare company_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Year for which this objective is set',
  })
  declare year: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment:
      'Category of the objective (e.g., Entwicklung/F&E, Finanzen, HR/People & Culture)',
  })
  declare category: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Title of the objective',
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Detailed description of the objective',
  })
  declare description?: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Array of target strings',
  })
  declare targets?: string[];

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Timeframe for achieving the objective',
  })
  declare timeframe?: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
    allowNull: false,
    comment: 'Whether this objective is active',
  })
  declare is_active: CreationOptional<boolean>;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Sort order for display within category and year',
  })
  declare sort_order?: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Virtual field to easily check if objective is global
  get is_global(): boolean {
    return this.company_id === null;
  }

  // Virtual field to get company-specific status
  get is_company_specific(): boolean {
    return this.company_id !== null;
  }
}
