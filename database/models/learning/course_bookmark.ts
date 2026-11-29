import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { Course } from './course';

@Table({
  modelName: 'CourseBookmark',
  tableName: 'course_bookmarks',
  schema: 'public',
  name: {
    singular: 'course_bookmark',
    plural: 'course_bookmarks',
  },
})
export class CourseBookmark extends Model<
  InferAttributes<CourseBookmark>,
  InferCreationAttributes<CourseBookmark>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare bookmark_id: CreationOptional<number>;

  @ForeignKey(() => Course)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare course_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare notes: string | null;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare created_at: CreationOptional<Date>;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => Course, 'course_id')
  declare course?: NonAttribute<Course>;

  @BelongsTo(() => User, 'user_id')
  declare user?: NonAttribute<User>;
}

export default CourseBookmark;

