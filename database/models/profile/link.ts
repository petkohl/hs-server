import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsToMany,
  Column,
  DataType,
  HasMany,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Profile } from './profile';
import { Profile_Link } from './profile_link';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'links',
  modelName: 'link',
  name: { singular: 'link', plural: 'links' },
})
export class Link extends Model<
  InferAttributes<Link>,
  InferCreationAttributes<Link>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  })
  declare link_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
    unique: true,
  })
  declare title: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare base_url: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsToMany(() => Profile, () => Profile_Link)
  declare profiles: NonAttribute<Profile[]>;

  @HasMany(() => Profile_Link)
  declare profile_links: NonAttribute<Profile_Link[]>;
}
