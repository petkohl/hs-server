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
  HasOne,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { JobPosting } from './job_posting';
import { JobApplicationLike } from './job_application_like';
import { JobApplicationMatch } from './job_application_match';
import { JobApplicationMessage } from './job_application_message';

@Table({
  schema: 'public',
  tableName: 'job_applications',
  modelName: 'JobApplication',
  name: {
    singular: 'job_application',
    plural: 'job_applications',
  },
})
export class JobApplication extends Model<
  InferAttributes<JobApplication>,
  InferCreationAttributes<JobApplication>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare job_application_id: CreationOptional<number>;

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
    comment: 'Mitarbeiter der die Stelle geliked hat',
  })
  declare user_id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Warum interessiert sich der Mitarbeiter für diese Stelle',
  })
  declare motivation_text?: string;

  @Column({
    type: DataType.ENUM('liked', 'withdrawn'),
    allowNull: false,
    defaultValue: 'liked',
    comment: 'Status der Bewerbung',
  })
  declare status: CreationOptional<'liked' | 'withdrawn'>;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Priorität des Bewerbers (1 = höchste, 2 = mittel, 3 = niedrig)',
    validate: {
      min: 1,
      max: 3,
    },
  })
  declare priority?: CreationOptional<1 | 2 | 3>;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Sortierreihenfolge innerhalb einer Priorität (niedrigere Zahl = höhere Position)',
  })
  declare sort_order?: CreationOptional<number>;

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
    foreignKey: 'user_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare user: NonAttribute<User>;

  @HasMany(() => JobApplicationLike, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare likes: NonAttribute<JobApplicationLike[]>;

  @HasOne(() => JobApplicationMatch, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare match: NonAttribute<JobApplicationMatch>;

  @HasMany(() => JobApplicationMessage, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare messages: NonAttribute<JobApplicationMessage[]>;
}

