import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  Column,
  DataType,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  modelName: 'file',
  tableName: 'files',
  name: {
    singular: 'file',
    plural: 'files',
  },
})
export class File extends Model<
  InferAttributes<File>,
  InferCreationAttributes<File>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare file_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare filename: string;

  @Column(DataType.TEXT)
  declare parsed_pdf: string;

  @Column(DataType.INTEGER)
  declare parsed_pdf_pages: number;

  @Column(DataType.TEXT)
  declare parsed_pdf_info: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;
} 