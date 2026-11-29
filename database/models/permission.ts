import {
  AutoIncrement,
  Column,
  DataType,
  HasMany,
  Model,
  PrimaryKey,
  Table,
  Unique,
} from 'sequelize-typescript';

import { UserPermission } from './user_permission';

@Table({ tableName: 'permissions', timestamps: false })
export class Permission extends Model<Permission> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare permission_id: number;

  @Unique
  @Column(DataType.STRING)
  declare name: string;

  @Column(DataType.STRING)
  declare description?: string;

  @HasMany(() => UserPermission, 'permission_id')
  declare userPermissions: any[];
}
