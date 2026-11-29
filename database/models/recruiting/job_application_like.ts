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

@Table({
  schema: 'public',
  tableName: 'job_application_likes',
  modelName: 'JobApplicationLike',
  name: {
    singular: 'job_application_like',
    plural: 'job_application_likes',
  },
})
export class JobApplicationLike extends Model<
  InferAttributes<JobApplicationLike>,
  InferCreationAttributes<JobApplicationLike>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare like_id: CreationOptional<number>;

  @ForeignKey(() => JobApplication)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Referenz zur Bewerbung',
  })
  declare job_application_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'HR Mitarbeiter der den Kandidaten geliked hat',
  })
  declare hr_user_id: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => JobApplication, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare job_application: NonAttribute<JobApplication>;

  @BelongsTo(() => User, {
    foreignKey: 'hr_user_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare hr_user: NonAttribute<User>;
}

