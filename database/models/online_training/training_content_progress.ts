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
import { TrainingContent } from './training_content';

@Table({
  modelName: 'TrainingContentProgress',
  tableName: 'training_content_progress',
  schema: 'public',
  name: {
    singular: 'trainingContentProgress',
    plural: 'trainingContentProgress',
  },
})
export class TrainingContentProgress extends Model<
  InferAttributes<TrainingContentProgress>,
  InferCreationAttributes<TrainingContentProgress>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare training_content_progress_id: CreationOptional<number>;

  @ForeignKey(() => TrainingContent)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare training_content_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_completed: boolean;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare video_progress_seconds: null | number;

  @Column({
    type: DataType.DECIMAL(5, 2),
    allowNull: true,
  })
  declare quiz_score: null | number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare completed_at: Date | null;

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
  @BelongsTo(() => TrainingContent, 'training_content_id')
  declare trainingContent?: NonAttribute<TrainingContent>;

  @BelongsTo(() => User, 'user_id')
  declare user?: NonAttribute<User>;
}

export default TrainingContentProgress;
