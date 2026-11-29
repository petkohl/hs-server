'use strict';

import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  Column,
  DataType,
  DefaultScope,
  HasMany,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { User } from './user';

//TODO: PK 20240528: mit Julian besprechen, was alles gelöscht wird, wenn eine company
//gelöscht wird. Evtl. nur eine gewisse Zeit inaktiv stellen.

@DefaultScope(() => ({
  attributes: { exclude: ['created_at', 'updated_at'] },
}))
@Scopes(() => ({
  nameOnly: {
    attributes: ['company_id', 'name'],
  },
}))
@Table({
  schema: 'public',
  tableName: 'companies',
  modelName: 'company',
  name: { singular: 'company', plural: 'companies' },
})
export class Company extends Model<
  InferAttributes<Company>,
  InferCreationAttributes<Company>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare company_id: CreationOptional<number>;

  @Column({ type: DataType.STRING, unique: true })
  declare name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare presentation?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare logo_url?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare industry?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare website_url?: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare founded_year?: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare headquarters?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern von Links zu sozialen Medien als JSON-Objekt
    allowNull: true,
  })
  declare social_media?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare mission?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare vision?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare values?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare culture?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare diversity_inclusion?: string;

  @Column({
    type: DataType.STRING, // Alternativ: DataType.FLOAT, falls genauer Wert benötigt wird
    allowNull: true,
  })
  declare revenue?: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare number_of_employees?: number;

  @Column({
    type: DataType.JSON, // Zum Speichern einer Liste von Standorten als JSON-Objekt
    allowNull: true,
  })
  declare locations?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare career_page_url?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern von Mitarbeiterbewertungen als JSON-Objekt
    allowNull: true,
  })
  declare employee_reviews?: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  declare glassdoor_rating?: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  declare indeed_rating?: number;

  @Column({
    type: DataType.JSON, // Zum Speichern einer Liste von wichtigen Projekten als JSON-Objekt
    allowNull: true,
  })
  declare key_projects?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern einer Liste von Produkten und Dienstleistungen als JSON-Objekt
    allowNull: true,
  })
  declare products_services?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern einer Liste von Auszeichnungen als JSON-Objekt
    allowNull: true,
  })
  declare awards?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern von CSR-Initiativen als JSON-Objekt
    allowNull: true,
  })
  declare csr_initiatives?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern von Nachhaltigkeitspraktiken als JSON-Objekt
    allowNull: true,
  })
  declare sustainability_practices?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern von Engagement in der Gemeinschaft als JSON-Objekt
    allowNull: true,
  })
  declare community_involvement?: string;

  @Column({
    type: DataType.JSON, // Zum Speichern von Medienberichten als JSON-Objekt
    allowNull: true,
  })
  declare media_mentions?: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  declare brand_reputation?: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare market_position?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @HasMany(() => User)
  declare users: NonAttribute<User[]>;
}
