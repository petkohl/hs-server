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
import { TrainingChapter } from './training_chapter';
import { TrainingContent } from './training_content';
import { TrainingModule } from './training_module';

@Table({
  modelName: 'TrainingProgress',
  tableName: 'training_progress',
  schema: 'public',
  name: {
    singular: 'trainingProgress',
    plural: 'trainingProgress',
  },
})
export class TrainingProgress extends Model<
  InferAttributes<TrainingProgress>,
  InferCreationAttributes<TrainingProgress>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare training_progress_id: CreationOptional<number>;

  @ForeignKey(() => TrainingModule)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare training_module_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @ForeignKey(() => TrainingChapter)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare training_chapter_id: null | number;

  @ForeignKey(() => TrainingContent)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare training_content_id: null | number;

  @Column({
    type: DataType.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0,
  })
  declare progress_percentage: number;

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
  declare started_at: CreationOptional<Date>;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare last_accessed_at: CreationOptional<Date>;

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
  @BelongsTo(() => TrainingModule, 'training_module_id')
  declare trainingModule?: NonAttribute<TrainingModule>;

  @BelongsTo(() => User, 'user_id')
  declare user?: NonAttribute<User>;

  @BelongsTo(() => TrainingChapter, 'training_chapter_id')
  declare trainingChapter?: NonAttribute<TrainingChapter>;

  @BelongsTo(() => TrainingContent, 'training_content_id')
  declare trainingContent?: NonAttribute<TrainingContent>;
}

export default TrainingProgress;
