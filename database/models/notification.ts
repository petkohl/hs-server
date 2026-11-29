import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

import { User } from './user';

export interface NotificationAttributes {
  created_at: Date;
  data?: any; // JSON data for additional context
  is_read: boolean;
  message: string;
  notification_id: number;
  read_at?: Date;
  target_role?: 'employee' | 'hr'; // Role that should see this notification
  title: string;
  type:
    | 'filter_shared'
    | 'final_review_due'
    | 'goal_agreement_completed'
    | 'goal_agreement_created'
    | 'goal_agreement_template_available'
    | 'interim_review_due'
    | 'okr_invitation_received'
    | 'okr_key_result_submitted'
    | 'okr_key_result_approved'
    | 'okr_key_result_rejected'
    | 'okr_key_result_edited'
    | 'okr_key_result_deleted'
    | 'okr_key_result_rated'
    | 'people_principle_feedback_received'
    | 'people_principle_feedback_request'
    | 'pip_completed'
    | 'pip_created'
    | 'potential_assessment_hr_approved'
    | 'potential_assessment_hr_submitted'
    | 'potential_assessment_submitted';
  updated_at: Date;
  user_id: number;
}

export type NotificationCreationAttributes = Omit<
  NotificationAttributes,
  'created_at' | 'notification_id' | 'updated_at'
>;

@Table({
  schema: 'public',
  tableName: 'notifications',
  modelName: 'notification',
  name: { singular: 'notification', plural: 'notifications' },
  indexes: [
    {
      fields: ['user_id'],
    },
    {
      fields: ['is_read'],
    },
    {
      fields: ['created_at'],
    },
  ],
})
export class Notification extends Model<
  NotificationAttributes,
  NotificationCreationAttributes
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    field: 'notification_id',
  })
  declare notification_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @Column({
    type: DataType.ENUM(
      'goal_agreement_created',
      'goal_agreement_completed',
      'pip_created',
      'pip_completed',
      'interim_review_due',
      'final_review_due',
      'goal_agreement_template_available',
      'people_principle_feedback_request',
      'people_principle_feedback_received',
      'potential_assessment_submitted',
      'potential_assessment_hr_submitted',
      'potential_assessment_hr_approved',
      'okr_invitation_received',
      'okr_key_result_submitted',
      'okr_key_result_approved',
      'okr_key_result_rejected',
      'okr_key_result_edited',
      'okr_key_result_deleted',
      'okr_key_result_rated',
      'filter_shared'
    ),
    allowNull: false,
  })
  declare type: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare title: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare message: string;

  @Column({ type: DataType.JSON, allowNull: true })
  declare data?: any;

  @Column({ type: DataType.ENUM('employee', 'hr'), allowNull: true })
  declare target_role?: 'employee' | 'hr';

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  declare is_read: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  declare read_at?: Date;

  @CreatedAt
  @Column({ type: DataType.DATE })
  declare created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  declare updated_at: Date;

  @BelongsTo(() => User, 'user_id')
  declare user: User;
}
