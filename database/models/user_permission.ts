import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { Permission } from './permission';
import { User } from './user';

@Table({ tableName: 'user_permissions', timestamps: false })
export class UserPermission extends Model<UserPermission> {
  @PrimaryKey
  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  declare user_id: number;

  @PrimaryKey
  @ForeignKey(() => Permission)
  @Column(DataType.INTEGER)
  declare permission_id: number;

  @Column(DataType.STRING)
  declare context_type?: string;

  @Column(DataType.INTEGER)
  declare context_id?: number;

  @BelongsTo(() => User, 'user_id')
  declare user: any;

  @BelongsTo(() => Permission, 'permission_id')
  declare permission: any;
}
