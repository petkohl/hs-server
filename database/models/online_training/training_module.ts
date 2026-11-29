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

import { User } from '../user';
import { TrainingChapter } from './training_chapter';
import { TrainingProgress } from './training_progress';

@Table({
  modelName: 'TrainingModule',
  tableName: 'training_modules',
  schema: 'public',
  name: {
    singular: 'trainingModule',
    plural: 'trainingModules',
  },
})
export class TrainingModule extends Model<
  InferAttributes<TrainingModule>,
  InferCreationAttributes<TrainingModule>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare training_module_id: CreationOptional<number>;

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
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare thumbnail_url: null | string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare estimated_duration_minutes: null | number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare is_active: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_mandatory: boolean;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  declare category: null | string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare created_by_user_id: null | number;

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
  @BelongsTo(() => User, 'created_by_user_id')
  declare createdBy?: NonAttribute<User>;

  @HasMany(() => TrainingChapter, 'training_module_id')
  declare chapters?: NonAttribute<TrainingChapter[]>;

  @HasMany(() => TrainingProgress, 'training_module_id')
  declare progress?: NonAttribute<TrainingProgress[]>;
}

export default TrainingModule;
