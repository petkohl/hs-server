import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { Link } from './link';
import { Profile } from './profile';

@Table({
  schema: 'profile',
  tableName: 'profiles_links',
  modelName: 'profile_link',
  name: { singular: 'profile_link', plural: 'profiles_links' },
})
export class Profile_Link extends Model<
  InferAttributes<Profile_Link>,
  InferCreationAttributes<Profile_Link>
> {
  @PrimaryKey
  @ForeignKey(() => Profile)
  @Column({
    type: DataType.INTEGER,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare profile_id: CreationOptional<number>;

  @PrimaryKey
  @ForeignKey(() => Link)
  @Column({
    type: DataType.INTEGER,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare link_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: false,
  })
  declare profile_link_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare url: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Profile)
  declare profile: NonAttribute<Profile>;

  @BelongsTo(() => Link)
  declare link: NonAttribute<Link>;
}
