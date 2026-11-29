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
import { LearningSkill } from './skill';

@Table({
  modelName: 'CourseSkill',
  tableName: 'course_skills',
  schema: 'public',
  name: {
    singular: 'course_skill',
    plural: 'course_skills',
  },
})
export class CourseSkill extends Model<
  InferAttributes<CourseSkill>,
  InferCreationAttributes<CourseSkill>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare course_skill_id: CreationOptional<number>;

  @ForeignKey(() => Course)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare course_id: number;

  @ForeignKey(() => LearningSkill)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare skill_id: number;

  @Column({
    type: DataType.ENUM('beginner', 'intermediate', 'expert'),
    allowNull: true,
    comment: 'Welches Level wird nach dem Kurs erreicht',
  })
  declare proficiency_level: 'beginner' | 'intermediate' | 'expert' | null;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Haupt-Skill des Kurses',
  })
  declare is_primary: boolean;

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

  @BelongsTo(() => LearningSkill, 'skill_id')
  declare skill?: NonAttribute<LearningSkill>;
}

export default CourseSkill;
