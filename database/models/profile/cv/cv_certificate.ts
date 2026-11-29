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

@Scopes(() => ({
  defaultScope: {
    attributes: {
      exclude: ['created_at', 'updated_at'],
    },
  },
}))
@Table({
  modelName: 'cv_certificate',
  tableName: 'cv_certificates',
  schema: 'profile',
})
export class CV_Certificate extends Model<
  InferAttributes<CV_Certificate>,
  InferCreationAttributes<CV_Certificate>
> {
  @AutoIncrement
  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare cv_certificate_id: CreationOptional<number>;

  @ForeignKey(() => CV)
  @Column({
    type: DataType.INTEGER,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare cv_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare institution: string;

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
