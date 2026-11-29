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

import { Course } from './course';

@Table({
  modelName: 'CourseTranslation',
  tableName: 'course_translations',
  schema: 'public',
  name: {
    singular: 'courseTranslation',
    plural: 'courseTranslations',
  },
})
export class CourseTranslation extends Model<
  InferAttributes<CourseTranslation>,
  InferCreationAttributes<CourseTranslation>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare course_translation_id: CreationOptional<number>;

  @ForeignKey(() => Course)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare course_id: number;

  @Column({
    type: DataType.STRING(10),
    allowNull: false,
  })
  declare locale: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description: null | string;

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

  @BelongsTo(() => Course, 'course_id')
  declare course?: NonAttribute<Course>;
}

export default CourseTranslation;
