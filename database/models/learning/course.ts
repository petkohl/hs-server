import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { CourseManager } from './course_manager';
import { CourseSkill } from './course_skill';
import { CourseTranslation } from './course_translation';
import { Session } from './session';
import { LearningSkill } from './skill';

@Table({
  modelName: 'Course',
  tableName: 'courses',
  schema: 'public',
  name: {
    singular: 'course',
    plural: 'courses',
  },
})
export class Course extends Model<
  InferAttributes<Course>,
  InferCreationAttributes<Course>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare course_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  declare title: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare title_en: null | string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description: null | string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description_en: null | string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
    unique: true,
  })
  declare course_code: null | string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  declare category: null | string;

  @Column({
    type: DataType.DECIMAL(5, 2),
    allowNull: true,
  })
  declare duration_hours: null | number;

  @Column({
    type: DataType.ENUM('beginner', 'intermediate', 'expert'),
    allowNull: true,
  })
  declare level: 'beginner' | 'expert' | 'intermediate' | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare max_participants: null | number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  declare price: null | number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare is_internal: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_mandatory: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare is_active: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_historical: boolean;

  @Column({
    type: DataType.STRING(10),
    allowNull: false,
    defaultValue: 'de',
  })
  declare source_locale: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare created_by_user_id: null | number;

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
  @BelongsTo(() => User, 'created_by_user_id')
  declare createdBy?: NonAttribute<User>;

  @HasMany(() => Session, 'course_id')
  declare sessions?: NonAttribute<Session[]>;

  @BelongsToMany(() => LearningSkill, () => CourseSkill)
  declare skills?: NonAttribute<LearningSkill[]>;

  @HasMany(() => CourseSkill, 'course_id')
  declare courseSkills?: NonAttribute<CourseSkill[]>;

  @BelongsToMany(() => User, {
    through: () => CourseManager,
    foreignKey: 'course_id',
    otherKey: 'user_id',
    as: 'managers',
  })
  declare managers?: NonAttribute<User[]>;

  @HasMany(() => CourseTranslation, {
    foreignKey: 'course_id',
    as: 'translations',
  })
  declare translations?: NonAttribute<CourseTranslation[]>;
}

export default Course;
