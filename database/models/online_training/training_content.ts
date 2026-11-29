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

import { TrainingChapter } from './training_chapter';
import { TrainingContentProgress } from './training_content_progress';

@Table({
  modelName: 'TrainingContent',
  tableName: 'training_content',
  schema: 'public',
  name: {
    singular: 'trainingContent',
    plural: 'trainingContent',
  },
})
export class TrainingContent extends Model<
  InferAttributes<TrainingContent>,
  InferCreationAttributes<TrainingContent>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare training_content_id: CreationOptional<number>;

  @ForeignKey(() => TrainingChapter)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare training_chapter_id: number;

  @Column({
    type: DataType.ENUM('video', 'text', 'image', 'quiz', 'document'),
    allowNull: false,
  })
  declare content_type: 'document' | 'image' | 'quiz' | 'text' | 'video';

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare content: null | string;

  @Column({
    type: DataType.STRING(1000),
    allowNull: true,
  })
  declare video_url: null | string;

  @Column({
    type: DataType.ENUM('youtube', 'vimeo', 'internal', 'other'),
    allowNull: true,
  })
  declare video_provider: 'internal' | 'other' | 'vimeo' | 'youtube' | null;

  @Column({
    type: DataType.STRING(1000),
    allowNull: true,
  })
  declare image_url: null | string;

  @Column({
    type: DataType.STRING(1000),
    allowNull: true,
  })
  declare document_url: null | string;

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
  declare duration_seconds: null | number;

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
  @BelongsTo(() => TrainingChapter, 'training_chapter_id')
  declare trainingChapter?: NonAttribute<TrainingChapter>;

  @HasMany(() => TrainingContentProgress, 'training_content_id')
  declare progress?: NonAttribute<TrainingContentProgress[]>;
}

export default TrainingContent;
