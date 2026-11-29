import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsToMany,
  Column,
  DataType,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from './user';
import { UsersPosition } from './users_position';
import { JobPosting } from './recruiting/job_posting';

@Table({
  modelName: 'Position',
  tableName: 'positions',
  schema: 'public',
  name: {
    singular: 'position',
    plural: 'positions',
  },
})
export class Position extends Model<
  InferAttributes<Position>,
  InferCreationAttributes<Position>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare position_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Titel der Position',
  })
  declare position_title: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsToMany(() => User, () => UsersPosition, 'position_id', 'user_id')
  declare users: NonAttribute<User[]>;

  @HasMany(() => JobPosting, {
    foreignKey: 'position_id',
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  declare job_postings: NonAttribute<JobPosting[]>;
}

