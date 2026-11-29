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
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { JobApplication } from './job_application';

@Table({
  schema: 'public',
  tableName: 'job_application_messages',
  modelName: 'JobApplicationMessage',
  name: {
    singular: 'job_application_message',
    plural: 'job_application_messages',
  },
})
export class JobApplicationMessage extends Model<
  InferAttributes<JobApplicationMessage>,
  InferCreationAttributes<JobApplicationMessage>
> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare message_id: CreationOptional<number>;

  @ForeignKey(() => JobApplication)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Referenz zur Bewerbung',
  })
  declare job_application_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Wer hat die Nachricht gesendet (HR)',
  })
  declare sent_by: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Betreff der Nachricht',
  })
  declare subject: CreationOptional<string | null>;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    comment: 'Inhalt der Nachricht',
  })
  declare message: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Wurde die Nachricht gelesen?',
  })
  declare is_read: CreationOptional<boolean>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => JobApplication, {
    foreignKey: 'job_application_id',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare job_application: NonAttribute<JobApplication>;

  @BelongsTo(() => User, {
    foreignKey: 'sent_by',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare sender: NonAttribute<User>;
}

