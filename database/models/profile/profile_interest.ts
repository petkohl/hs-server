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
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Interest } from './interest';
import { Profile } from './profile';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'profiles_interests',
  modelName: 'profile_interest',
  name: { singular: 'profile_interest', plural: 'profiles_interests' },
})
export class Profile_Interest extends Model<
  InferAttributes<Profile_Interest>,
  InferCreationAttributes<Profile_Interest>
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
  @ForeignKey(() => Interest)
  @Column({
    type: DataType.INTEGER,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare interest_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: false,
  })
  declare profile_interest_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Profile)
  declare profile: NonAttribute<Profile>;

  @BelongsTo(() => Interest)
  declare interest: NonAttribute<Interest>;
}
