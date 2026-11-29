import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { Course } from './course';
import { Trainer } from './trainer';
import { User } from '../user';
import { Registration } from './registration';

@Table({
  modelName: 'Session',
  tableName: 'sessions',
  schema: 'public',
  name: {
    singular: 'session',
    plural: 'sessions',
  },
})
export class Session extends Model<
  InferAttributes<Session>,
  InferCreationAttributes<Session>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare session_id: CreationOptional<number>;

  @ForeignKey(() => Course)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare course_id: number;

  @ForeignKey(() => Trainer)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare trainer_id: number | null;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Session-spezifischer Titel, optional',
  })
  declare title: string | null;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  declare session_date_start: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  declare session_date_end: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare location: string | null;

  @Column({
    type: DataType.ENUM('onsite', 'online', 'hybrid'),
    allowNull: true,
  })
  declare location_type: 'onsite' | 'online' | 'hybrid' | null;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
    comment: 'Zoom, Teams, etc.',
  })
  declare meeting_link: string | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Überschreibt Course max_participants wenn gesetzt',
  })
  declare max_participants: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  declare current_participants: number;

  @Column({
    type: DataType.ENUM('planned', 'confirmed', 'ongoing', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'planned',
  })
  declare status: 'planned' | 'confirmed' | 'ongoing' | 'completed' | 'cancelled';

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare notes: string | null;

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
  @BelongsTo(() => Course, 'course_id')
  declare course?: NonAttribute<Course>;

  @BelongsTo(() => Trainer, 'trainer_id')
  declare trainer?: NonAttribute<Trainer>;

  @HasMany(() => Registration, 'session_id')
  declare registrations?: NonAttribute<Registration[]>;

  @BelongsToMany(() => User, () => Registration)
  declare participants?: NonAttribute<User[]>;
}

export default Session;
