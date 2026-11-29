import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  AutoIncrement,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { Company } from '../company';
import { Position } from '../position';
import { User } from '../user';

@Table({
  schema: 'public',
  tableName: 'job_postings',
  modelName: 'JobPosting',
  name: {
    singular: 'job_posting',
    plural: 'job_postings',
  },
})
export class JobPosting extends Model<
  InferAttributes<JobPosting>,
  InferCreationAttributes<JobPosting>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare job_posting_id: CreationOptional<number>;

  @ForeignKey(() => Position)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Referenz zur Position',
  })
  declare position_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Titel der Stellenausschreibung (kann von Position abweichen)',
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Beschreibung der Stelle',
  })
  declare description?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Anforderungen an den Bewerber',
  })
  declare requirements?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Standort der Stelle',
  })
  declare location?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Externe Job-ID (z.B. MER0003XJT)',
  })
  declare job_id?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Stellentyp (z.B. Direkteinstieg gewerblich)',
  })
  declare employment_type_category?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Tätigkeitsbereich (z.B. Finanzen/Controlling)',
  })
  declare department?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Stadt der Stelle',
  })
  declare city?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Detaillierte Ortsangabe mit Gesellschaft',
  })
  declare location_details?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Externer Link zur Stellenausschreibung',
  })
  declare external_link?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Logo der Organisation',
  })
  declare organization_logo?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Organisationscode',
  })
  declare organization_code?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Benefits der Stelle',
  })
  declare benefits?: string;

  @Column({
    type: DataType.ENUM(
      'full_time',
      'part_time',
      'contract',
      'internship',
      'temporary'
    ),
    allowNull: false,
    defaultValue: 'full_time',
    comment: 'Art der Beschäftigung',
  })
  declare employment_type: CreationOptional<
    'contract' | 'full_time' | 'internship' | 'part_time' | 'temporary'
  >;

  @Column({
    type: DataType.ENUM(
      'preparation',
      'online',
      'offline',
      'archived'
    ),
    allowNull: false,
    defaultValue: 'preparation',
    comment: 'Status der Stellenausschreibung',
  })
  declare status: CreationOptional<
    'archived' | 'offline' | 'online' | 'preparation'
  >;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Veröffentlichungsdatum',
  })
  declare published_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Bewerbungsfrist',
  })
  declare application_deadline?: Date;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'User der die Ausschreibung erstellt hat',
  })
  declare created_by?: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'HR-Betreuer der die Stelle verwaltet',
  })
  declare hr_manager_id?: number;

  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Company für Betreuungsscope',
  })
  declare company_id?: number;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
    comment: 'HR-defined weights for profile matching algorithm',
  })
  declare matching_weights?: {
    // Skills from job posting that should be weighted
    skillWeights?: Array<{ skill_id: number; skill_title: string; weight: number }>;
    // Important keywords/phrases that should be in candidate profiles
    importantKeywords?: string[];
    // Exclusion keywords/phrases that should NOT be in candidate profiles
    exclusionKeywords?: string[];
  };

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => Position, {
    foreignKey: 'position_id',
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  declare position: NonAttribute<Position>;

  @BelongsTo(() => User, {
    foreignKey: 'created_by',
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  })
  declare creator: NonAttribute<User>;

  @BelongsTo(() => User, {
    foreignKey: 'hr_manager_id',
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  })
  declare hr_manager: NonAttribute<User>;

  @BelongsTo(() => Company, {
    foreignKey: 'company_id',
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  })
  declare company: NonAttribute<Company>;
}
