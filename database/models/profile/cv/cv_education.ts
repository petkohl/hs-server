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

import { CV } from './cv'; // Annahme: Das CV-Modell existiert bereits

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  tableName: 'cv_education',
  schema: 'profile',
  modelName: 'cv_education',
  name: { singular: 'cv_education', plural: 'cv_education' },
})
export class CV_Education extends Model<
  InferAttributes<CV_Education>,
  InferCreationAttributes<CV_Education>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'cv_education_id',
  })
  declare cv_education_id: CreationOptional<number>;

  @ForeignKey(() => CV)
  @Column({
    type: DataType.INTEGER,
    field: 'cv_id',
    references: {
      model: 'cvs',
      key: 'cv_id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare cv_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
  })
  declare institution: string;

  @Column({
    type: DataType.STRING,
  })
  declare title: string;

  @Column({
    type: DataType.STRING,
  })
  declare degree: string;

  @Column({
    type: DataType.STRING,
  })
  declare grade: string;

  @Column({
    type: DataType.STRING,
  })
  declare description: string;

  @Column({
    type: DataType.DATE,
    field: 'date_start',
  })
  declare date_start: Date;

  @Column({
    type: DataType.DATE,
    field: 'date_end',
  })
  declare date_end: Date;

  @BelongsTo(() => CV, {
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare cv: NonAttribute<CV>;
}
