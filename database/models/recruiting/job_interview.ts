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

import { User } from '../user';
import { JobApplication } from './job_application';
import { JobApplicationMatch } from './job_application_match';

@Table({
  schema: 'public',
  tableName: 'job_interviews',
  modelName: 'JobInterview',
  name: {
    singular: 'job_interview',
    plural: 'job_interviews',
  },
})
export class JobInterview extends Model<
  InferAttributes<JobInterview>,
  InferCreationAttributes<JobInterview>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare interview_id: CreationOptional<number>;

  @ForeignKey(() => JobApplicationMatch)
  @Column({
    type: DataType.INTEGER,
    allowNull: true, // Allow null if interview is created directly from job application
    comment: 'Referenz zum Match (optional)',
  })
  declare match_id?: number;

  @ForeignKey(() => JobApplication)
  @Column({
    type: DataType.INTEGER,
    allowNull: true, // Allow null if interview is created from match
    comment: 'Direkte Referenz zur Bewerbung (optional, falls kein Match existiert)',
  })
  declare job_application_id?: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Geplantes Datum und Zeit des Interviews',
  })
  declare scheduled_at: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Ort des Interviews',
  })
  declare location?: string;

  @Column({
    type: DataType.ENUM('phone', 'video', 'in_person'),
    allowNull: false,
    defaultValue: 'in_person',
    comment: 'Art des Interviews',
  })
  declare interview_type: CreationOptional<'phone' | 'video' | 'in_person'>;

  @Column({
    type: DataType.ENUM('scheduled', 'completed', 'cancelled', 'rescheduled'),
    allowNull: false,
    defaultValue: 'scheduled',
    comment: 'Status des Interviews',
  })
  declare status: CreationOptional<
    'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
  >;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Notizen zum Interview',
  })
  declare notes?: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Wer hat das Interview erstellt',
  })
  declare created_by?: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => JobApplicationMatch, {
    foreignKey: 'match_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare match?: NonAttribute<JobApplicationMatch>;

  @BelongsTo(() => JobApplication, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare job_application?: NonAttribute<JobApplication>;

  @BelongsTo(() => User, {
    foreignKey: 'created_by',
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  })
  declare creator: NonAttribute<User>;
}

