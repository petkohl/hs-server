import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  AllowNull,
  AutoIncrement,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { CV } from './cv';
import { CV_Project } from './cv_project';

@Scopes(() => ({
  lookup: {
    attributes: ['cv_id', 'cv_position_id'],
  },
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'cv_positions',
  modelName: 'cv_position',
  name: { singular: 'cv_position', plural: 'cv_positions' },
})
export class CV_Position extends Model<
  InferAttributes<CV_Position>,
  InferCreationAttributes<CV_Position>
> {
  @PrimaryKey
  @AutoIncrement
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare cv_position_id: CreationOptional<number>;

  @ForeignKey(() => CV)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare cv_id: CreationOptional<number>;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare company: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare title: string;

  @Column(DataType.STRING)
  declare description: string;

  @Column(DataType.STRING)
  declare tasks: string;

  @Column(DataType.STRING)
  declare achievements: string;

  @AllowNull(false)
  @Column(DataType.DATE)
  declare date_start: Date;

  @Column(DataType.DATE)
  declare date_end: Date;

  @BelongsTo(() => CV, {
    targetKey: 'cv_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare cv: NonAttribute<CV>;

  @HasMany(() => CV_Project, {
    foreignKey: 'cv_position_id',
  })
  declare cv_projects: NonAttribute<CV_Project[]>;
}
