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
import { JobPosting } from './job_posting';

@Table({
  schema: 'public',
  tableName: 'job_posting_viewed_candidates',
  modelName: 'JobPostingViewedCandidates',
  name: {
    singular: 'job_posting_viewed_candidates',
    plural: 'job_posting_viewed_candidates',
  },
})
export class JobPostingViewedCandidates extends Model<
  InferAttributes<JobPostingViewedCandidates>,
  InferCreationAttributes<JobPostingViewedCandidates>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare viewed_id: CreationOptional<number>;

  @ForeignKey(() => JobPosting)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Referenz zur Stellenausschreibung',
  })
  declare job_posting_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'HR-User der die Kandidaten angeschaut hat',
  })
  declare hr_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Anzahl der Kandidaten, die zuletzt angeschaut wurden',
  })
  declare viewed_application_count: CreationOptional<number>;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
    comment: 'Zeitpunkt, wann die Kandidaten zuletzt angeschaut wurden',
  })
  declare viewed_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => JobPosting, {
    foreignKey: 'job_posting_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare job_posting: NonAttribute<JobPosting>;

  @BelongsTo(() => User, {
    foreignKey: 'hr_user_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare hr_user: NonAttribute<User>;
}

