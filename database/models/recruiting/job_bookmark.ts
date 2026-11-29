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
  tableName: 'job_bookmarks',
  modelName: 'JobBookmark',
  name: {
    singular: 'job_bookmark',
    plural: 'job_bookmarks',
  },
})
export class JobBookmark extends Model<
  InferAttributes<JobBookmark>,
  InferCreationAttributes<JobBookmark>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare bookmark_id: CreationOptional<number>;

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
    comment: 'Mitarbeiter der die Stelle vorgemerkt hat',
  })
  declare user_id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Notizen zur vorgemerkten Stelle',
  })
  declare notes?: string;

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
}

