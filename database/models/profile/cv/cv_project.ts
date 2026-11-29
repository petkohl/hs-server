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
  Scopes,
  Table,
} from 'sequelize-typescript';

import { CV } from './cv';
import { CV_Position } from './cv_position';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'cv_projects',
  modelName: 'cv_project',
  name: { singular: 'cv_project', plural: 'cv_projects' },
})
export class CV_Project extends Model<
  InferAttributes<CV_Project>,
  InferCreationAttributes<CV_Project>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare cv_project_id: CreationOptional<number>;

  @ForeignKey(() => CV_Position)
  @Column(DataType.INTEGER)
  declare cv_position_id: CreationOptional<number>;

  @ForeignKey(() => CV)
  @Column(DataType.INTEGER)
  declare cv_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare title: string;

  @Column(DataType.STRING)
  declare description: string;

  @Column(DataType.STRING)
  declare tasks: string;

  @Column(DataType.STRING)
  declare achievements: string;

  @Column(DataType.DATE)
  declare date_start: Date;

  @Column(DataType.DATE)
  declare date_end: Date;

  @BelongsTo(() => CV_Position, {
    foreignKey: 'cv_position_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare parent: NonAttribute<CV_Position>;

  @BelongsTo(() => CV, {
    foreignKey: 'cv_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare cv: NonAttribute<CV>;
}
