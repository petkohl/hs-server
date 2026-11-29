import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import { User } from 'database/models/user';
import {
  BelongsTo,
  Column,
  DataType,
  DefaultScope,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';

@DefaultScope(() => ({
  attributes: { exclude: ['created_at', 'updated_at'] },
}))
@Table({
  schema: 'public',
  tableName: 'avatars',
  modelName: 'avatar',
  name: { singular: 'avatar', plural: 'avatars' },
})
export class Avatar extends Model<
  InferAttributes<Avatar>,
  InferCreationAttributes<Avatar>
> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  declare avatar_id: CreationOptional<number>;

  @Column({
    type: DataType.ENUM('initials', 'image'),
  })
  declare type: 'image' | 'initials';

  @Column({
    type: DataType.STRING,
  })
  declare initials?: string;

  @Column({
    type: DataType.STRING,
  })
  declare filename?: string;

  @Column({
    type: DataType.STRING,
  })
  declare user_color?: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER })
  declare user_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => User)
  declare user: NonAttribute<User>;
}
