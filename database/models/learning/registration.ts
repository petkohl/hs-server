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
import { Session } from './session';

@Table({
  modelName: 'Registration',
  tableName: 'registrations',
  schema: 'public',
  name: {
    singular: 'registration',
    plural: 'registrations',
  },
})
export class Registration extends Model<
  InferAttributes<Registration>,
  InferCreationAttributes<Registration>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare registration_id: CreationOptional<number>;

  @ForeignKey(() => Session)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare session_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare registration_date: Date;

  @Column({
    type: DataType.ENUM('registered', 'waitlist', 'confirmed', 'attended', 'cancelled', 'no_show'),
    allowNull: false,
    defaultValue: 'registered',
  })
  declare status: 'registered' | 'waitlist' | 'confirmed' | 'attended' | 'cancelled' | 'no_show';

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare attendance_confirmed: boolean;

  @Column({
    type: DataType.ENUM('not_started', 'in_progress', 'completed', 'failed'),
    allowNull: true,
  })
  declare completion_status: 'not_started' | 'in_progress' | 'completed' | 'failed' | null;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare certificate_issued: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare certificate_date: Date | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare notes: string | null;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Wer hat die Anmeldung vorgenommen',
  })
  declare registered_by_user_id: number | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare cancellation_reason: string | null;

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
  @BelongsTo(() => Session, 'session_id')
  declare session?: NonAttribute<Session>;

  @BelongsTo(() => User, 'user_id')
  declare participant?: NonAttribute<User>;

  @BelongsTo(() => User, 'registered_by_user_id')
  declare registeredBy?: NonAttribute<User>;
}

export default Registration;
