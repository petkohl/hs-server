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
import { TrainingModule } from './training_module';

@Table({
  modelName: 'TrainingCertificate',
  tableName: 'training_certificates',
  schema: 'public',
  name: {
    singular: 'trainingCertificate',
    plural: 'trainingCertificates',
  },
})
export class TrainingCertificate extends Model<
  InferAttributes<TrainingCertificate>,
  InferCreationAttributes<TrainingCertificate>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare training_certificate_id: CreationOptional<number>;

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

  @Column({
    type: DataType.STRING(1000),
    allowNull: true,
  })
  declare certificate_url: null | string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare issued_at: CreationOptional<Date>;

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
}

export default TrainingCertificate;
