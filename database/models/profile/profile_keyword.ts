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

import { Keyword } from './keyword';
import { Profile } from './profile';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  modelName: 'profile_keyword',
  name: { singular: 'profile_keyword', plural: 'profiles_keywords' },
  tableName: 'profiles_keywords',
  schema: 'profile',
})
export class Profile_Keyword extends Model<
  InferAttributes<Profile_Keyword>,
  InferCreationAttributes<Profile_Keyword>
> {
  @ForeignKey(() => Profile)
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare profile_id: CreationOptional<number>;

  @ForeignKey(() => Keyword)
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare keyword_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: false,
  })
  declare profile_keyword_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Profile)
  declare profile: NonAttribute<Profile>;

  @BelongsTo(() => Keyword)
  declare keyword: NonAttribute<Keyword>;
}
