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
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { OKRObjective } from './okr_objective';

export enum OKRInvitationStatus {
  PENDING = 'PENDING',
  KEY_RESULT_CREATED = 'KEY_RESULT_CREATED',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  EXPIRED = 'EXPIRED',
}

@Table({
  modelName: 'OKRInvitation',
  tableName: 'okr_invitations',
  schema: 'public',
  name: {
    singular: 'okr_invitation',
    plural: 'okr_invitations',
  },
})
export class OKRInvitation extends Model<
  InferAttributes<OKRInvitation>,
  InferCreationAttributes<OKRInvitation>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare invitation_id: CreationOptional<number>;

  @ForeignKey(() => OKRObjective)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'The OKR objective this invitation is for',
  })
  declare objective_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'The user who created the invitation (objective owner)',
  })
  declare invited_by_user_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'The user who is invited to contribute key results',
  })
  declare invited_user_id: number;

  @Column({
    type: DataType.ENUM('PENDING', 'KEY_RESULT_CREATED', 'ACCEPTED', 'DECLINED', 'EXPIRED'),
    allowNull: false,
    defaultValue: 'PENDING',
    comment: 'Status of the invitation',
  })
  declare status: OKRInvitationStatus;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Optional message from the inviter',
  })
  declare message?: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'When the invitation expires (optional)',
  })
  declare expires_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'When the invitation was accepted or declined',
  })
  declare responded_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare created_at: CreationOptional<Date>;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare updated_at: CreationOptional<Date>;

  // Associations
  @BelongsTo(() => OKRObjective, {
    foreignKey: 'objective_id',
    as: 'objective',
  })
  declare objective?: NonAttribute<OKRObjective>;

  @BelongsTo(() => User, {
    foreignKey: 'invited_by_user_id',
    as: 'invitedBy',
  })
  declare invitedBy?: NonAttribute<User>;

  @BelongsTo(() => User, {
    foreignKey: 'invited_user_id',
    as: 'invitedUser',
  })
  declare invitedUser?: NonAttribute<User>;
}
