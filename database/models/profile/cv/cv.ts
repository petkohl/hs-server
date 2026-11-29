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
  HasMany,
  Model,
  PrimaryKey,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Profile } from '../profile';
import { CV_Certificate } from './cv_certificate';
import { CV_Education } from './cv_education';
import { CV_Life } from './cv_life';
import { CV_Position } from './cv_position';
import { CV_Project } from './cv_project';

@Scopes(() => ({
  lookup: {
    attributes: ['cv_id', 'profile_id'],
  },
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
    include: [
      {
        model: CV_Position,
        order: [['date_start', 'DESC']],
        separate: true,
        include: [
          {
            model: CV_Project,
            order: [['date_start', 'DESC']],
            separate: true,
          },
        ],
      },
      {
        model: CV_Education,
        order: [['date_start', 'DESC']],
        separate: true,
      },
      {
        model: CV_Certificate,
        order: [['date_start', 'DESC']],
        separate: true,
      },
      {
        model: CV_Life,
        order: [['date_start', 'DESC']],
        separate: true,
      },
    ],
  },
}))
@Table({
  schema: 'profile',
  tableName: 'cvs',
  modelName: 'cv',
  name: { singular: 'cv', plural: 'cvs' },
})
export class CV extends Model<
  InferAttributes<CV>,
  InferCreationAttributes<CV>
> {
  @AutoIncrement
  @PrimaryKey
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare cv_id: CreationOptional<number>;

  @ForeignKey(() => Profile)
  @Column({
    type: DataType.INTEGER,
    unique: true,
    allowNull: false,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare profile_id: CreationOptional<number>;

  @BelongsTo(() => Profile)
  declare profile: NonAttribute<Profile>;

  @HasMany(() => CV_Position)
  declare cv_positions?: NonAttribute<CV_Position[]>;

  @HasMany(() => CV_Education)
  declare cv_education?: NonAttribute<CV_Education[]>;

  @HasMany(() => CV_Certificate)
  declare cv_certificates?: NonAttribute<CV_Certificate[]>;

  @HasMany(() => CV_Life)
  declare cv_life?: NonAttribute<CV_Life[]>;
}
