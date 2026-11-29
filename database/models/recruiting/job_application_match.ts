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
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { JobApplication } from './job_application';
import { JobInterview } from './job_interview';

@Table({
  schema: 'public',
  tableName: 'job_application_matches',
  modelName: 'JobApplicationMatch',
  name: {
    singular: 'job_application_match',
    plural: 'job_application_matches',
  },
})
export class JobApplicationMatch extends Model<
  InferAttributes<JobApplicationMatch>,
  InferCreationAttributes<JobApplicationMatch>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare match_id: CreationOptional<number>;

  @ForeignKey(() => JobApplication)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    unique: true,
    comment: 'Referenz zur Bewerbung (1:1 Beziehung)',
  })
  declare job_application_id: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
    comment: 'Wann das Match entstanden ist',
  })
  declare matched_at: CreationOptional<Date>;

  @Column({
    type: DataType.ENUM(
      'matched',
      'interview_scheduled',
      'interview_completed',
      'rejected',
      'accepted'
    ),
    allowNull: false,
    defaultValue: 'matched',
    comment: 'Status des Matches',
  })
  declare status: CreationOptional<
    | 'matched'
    | 'interview_scheduled'
    | 'interview_completed'
    | 'rejected'
    | 'accepted'
  >;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => JobApplication, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare job_application: NonAttribute<JobApplication>;

  @HasMany(() => JobInterview, {
    foreignKey: 'match_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare interviews: NonAttribute<JobInterview[]>;
}

