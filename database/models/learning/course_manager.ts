import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import type { User } from '../user';

@Table({
  tableName: 'course_managers',
  timestamps: true,
})
export class CourseManager extends Model<
  InferAttributes<CourseManager>,
  InferCreationAttributes<CourseManager>
> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  declare course_manager_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare course_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @Column({
    type: DataType.ENUM('owner', 'co_manager'),
    allowNull: false,
    defaultValue: 'co_manager',
    comment: 'Owner = Hauptverantwortlicher, Co-Manager = Mitverwalter',
  })
  declare role: 'owner' | 'co_manager';

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: 'Kann Sessions erstellen/bearbeiten',
  })
  declare can_edit_sessions: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: 'Kann Teilnehmer verwalten',
  })
  declare can_manage_participants: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Kann andere Manager hinzufügen',
  })
  declare can_add_managers: boolean;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Interne Notizen zur Rollenzuweisung',
  })
  declare notes: string | null;

  @CreatedAt
  @Column({
    type: DataType.DATE,
  })
  declare created_at: CreationOptional<Date>;

  @UpdatedAt
  @Column({
    type: DataType.DATE,
  })
  declare updated_at: CreationOptional<Date>;

  // Associations (without decorators to avoid circular dependency)
  declare course?: NonAttribute<any>;
  declare manager?: NonAttribute<User>;
}

export default CourseManager;

