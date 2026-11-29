import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  AutoIncrement,
  BelongsToMany,
  Column,
  DataType,
  HasMany,
  Model,
  PrimaryKey,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Profile } from './profile';
import { Profile_Keyword } from './profile_keyword';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'keywords',
  modelName: 'keyword',
  name: { singular: 'keyword', plural: 'keywords' },
})
export class Keyword extends Model<
  InferAttributes<Keyword>,
  InferCreationAttributes<Keyword>
> {
  @AutoIncrement
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare keyword_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare title: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsToMany(() => Profile, () => Profile_Keyword)
  declare profiles: NonAttribute<Profile[]>;

  @HasMany(() => Profile_Keyword)
  declare profile_keyword: NonAttribute<Profile_Keyword[]>;
}
