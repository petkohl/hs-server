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

import { Course } from './course';
import { CourseSkill } from './course_skill';

@Table({
  modelName: 'LearningSkill',
  tableName: 'learning_skills',
  schema: 'public',
  name: {
    singular: 'learning_skill',
    plural: 'learning_skills',
  },
})
export class LearningSkill extends Model<
  InferAttributes<LearningSkill>,
  InferCreationAttributes<LearningSkill>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare skill_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
  })
  declare name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare name_en: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description_en: string | null;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    comment: 'z.B. Technical, Soft Skills, Leadership',
  })
  declare category: string | null;

  @Column({
    type: DataType.ENUM('beginner', 'intermediate', 'expert'),
    allowNull: true,
  })
  declare level: 'beginner' | 'intermediate' | 'expert' | null;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare is_active: boolean;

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
  @BelongsToMany(() => Course, () => CourseSkill)
  declare courses?: NonAttribute<Course[]>;

  @HasMany(() => CourseSkill, 'skill_id')
  declare courseSkills?: NonAttribute<CourseSkill[]>;
}

export default LearningSkill;

