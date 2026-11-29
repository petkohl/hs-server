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

import { Profile } from './profile';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
    order: [['goal_id', 'ASC']],
  },
}))
@Table({
  schema: 'profile',
  tableName: 'goals',
  modelName: 'goal',
  name: { singular: 'goal', plural: 'goals' },
})
export class Goal extends Model<
  InferAttributes<Goal>,
  InferCreationAttributes<Goal>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare goal_id: CreationOptional<number>;

  @ForeignKey(() => Profile)
  @Column(DataType.INTEGER)
  declare profile_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare title: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Profile, {
    targetKey: 'profile_id',
    foreignKey: 'profile_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare profile: NonAttribute<Profile>;
}
