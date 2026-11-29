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

import { UserInstance } from './user_instance';

@Table({
  modelName: 'Agoal',
  tableName: 'agoals',
  schema: 'public',
  name: {
    singular: 'agoal',
    plural: 'agoals',
  },
  timestamps: true,
  underscored: false,
  freezeTableName: true,
})
export class Agoal extends Model<
  InferAttributes<Agoal>,
  InferCreationAttributes<Agoal>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare agoal_id: CreationOptional<number>;

  @ForeignKey(() => UserInstance)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'user_instance_id',
  })
  declare user_instance_id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare content: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare order_index: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 100,
    comment: 'Gewichtung des Ziels in Prozent (Standard: 100)',
  })
  declare weight: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Bewertung des Ziels (1-10 für COMPASS, etc.)',
  })
  declare rating?: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Kommentar zur Bewertung',
  })
  declare rating_comment?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_completed: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare completed_at?: Date;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    comment: 'Zwischenbilanz: Ist das Ziel on track?',
  })
  declare is_on_track?: boolean;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Zwischenbilanz: Kommentar zum Ziel',
  })
  declare interim_comment?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen
  @BelongsTo(() => UserInstance, 'user_instance_id')
  declare userInstance: NonAttribute<UserInstance>;
} 