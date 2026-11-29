import { Model, Column, Table, DataType, ForeignKey } from 'sequelize-typescript';
import { Profile } from './profile';
import { User } from '../user';

@Table({ tableName: 'profile_shares', timestamps: false })
export class ProfileShare extends Model<ProfileShare> {
  @ForeignKey(() => Profile)
  @Column(DataType.INTEGER)
  declare profile_id: number;

  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  declare target_user_id: number;

  @Column(DataType.STRING)
  declare permission: 'read' | 'write';
} 