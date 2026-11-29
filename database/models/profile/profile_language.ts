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
  Table,
} from 'sequelize-typescript';

import { Language } from './language';
import { Profile } from './profile';

@Table({
  schema: 'profile',
  tableName: 'profiles_languages',
  modelName: 'profile_language',
  name: { singular: 'profile_language', plural: 'profiles_languages' },
})
export class Profile_Language extends Model<
  InferAttributes<Profile_Language>,
  InferCreationAttributes<Profile_Language>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare profile_language_id: CreationOptional<number>;

  @ForeignKey(() => Profile)
  @Column({
    type: DataType.INTEGER,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare profile_id: CreationOptional<number>;

  @ForeignKey(() => Language)
  @Column({
    type: DataType.INTEGER,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare language_id: CreationOptional<number>;

  @Column(DataType.INTEGER)
  declare proficiency: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Profile)
  declare profile: NonAttribute<Profile>;

  @BelongsTo(() => Language)
  declare language: NonAttribute<Language>;
}
