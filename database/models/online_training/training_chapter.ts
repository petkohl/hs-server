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
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { TrainingContent } from './training_content';
import { TrainingModule } from './training_module';

@Table({
  modelName: 'TrainingChapter',
  tableName: 'training_chapters',
  schema: 'public',
  name: {
    singular: 'trainingChapter',
    plural: 'trainingChapters',
  },
})
export class TrainingChapter extends Model<
  InferAttributes<TrainingChapter>,
  InferCreationAttributes<TrainingChapter>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare training_chapter_id: CreationOptional<number>;

  @ForeignKey(() => TrainingModule)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare training_module_id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description: null | string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  declare order_index: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare estimated_duration_minutes: null | number;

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

  @HasMany(() => TrainingContent, 'training_chapter_id')
  declare content?: NonAttribute<TrainingContent[]>;
}

export default TrainingChapter;
