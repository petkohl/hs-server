import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';

import { Position } from './position';
import { User } from './user';

@Table({
  modelName: 'UsersPosition',
  tableName: 'users_positions',
  schema: 'public',
  name: {
    singular: 'users_position',
    plural: 'users_positions',
  },
})
export class UsersPosition extends Model<
  InferAttributes<UsersPosition>,
  InferCreationAttributes<UsersPosition>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare user_position_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @ForeignKey(() => Position)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare position_id: number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => User)
  declare user: User;

  @BelongsTo(() => Position)
  declare position: Position;
}

