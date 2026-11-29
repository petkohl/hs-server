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
import { Profile_Interest } from './profile_interest';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'interests',
  modelName: 'interest',
  name: { singular: 'interest', plural: 'interests' },
})
export class Interest extends Model<
  InferAttributes<Interest>,
  InferCreationAttributes<Interest>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare interest_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare title: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsToMany(() => Profile, () => Profile_Interest, 'interest_id')
  declare profiles: NonAttribute<Profile[]>;

  @HasMany(() => Profile_Interest)
  declare profile_interest: NonAttribute<Profile_Interest[]>;
}
