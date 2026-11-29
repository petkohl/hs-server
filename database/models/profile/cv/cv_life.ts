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
  Model,
  PrimaryKey,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { CV } from './cv';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  modelName: 'cv_life',
  name: { singular: 'cv_life', plural: 'cv_life' },
  tableName: 'cv_life',
  schema: 'profile',
})
export class CV_Life extends Model<
  InferAttributes<CV_Life>,
  InferCreationAttributes<CV_Life>
> {
  @PrimaryKey
  @AutoIncrement
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare cv_life_id: CreationOptional<number>;

  @ForeignKey(() => CV)
  @Column(DataType.INTEGER)
  declare cv_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare title: string;

  @Column(DataType.STRING)
  declare description: string;

  @Column(DataType.DATE)
  declare date_start: Date;

  @Column(DataType.DATE)
  declare date_end: Date;

  @BelongsTo(() => CV, {
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare cv: NonAttribute<CV>;
}
