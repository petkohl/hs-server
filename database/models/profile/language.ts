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
import { Profile_Language } from './profile_language';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'languages',
  modelName: 'language',
  name: { singular: 'language', plural: 'languages' },
})
export class Language extends Model<
  InferAttributes<Language>,
  InferCreationAttributes<Language>
> {
  @AutoIncrement
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare language_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare iso_code: string;

  @Column(DataType.STRING)
  declare title_de: string;

  @Column(DataType.STRING)
  declare title_en: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsToMany(() => Profile, () => Profile_Language)
  declare profiles: NonAttribute<Profile[]>;

  @HasMany(() => Profile_Language)
  declare profile_languages: NonAttribute<Profile_Language[]>;
}
