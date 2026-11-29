import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  Column,
  DataType,
  HasMany,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['createdAt', 'updatedAt'] },
  },
  lookup: {
    attributes: { exclude: ['createdAt', 'updatedAt'] },
  },
}))
@Table({
  schema: 'public',
  tableName: 'cities',
  modelName: 'city',
  name: { singular: 'city', plural: 'cities' },
})
export class City extends Model<
  InferAttributes<City>,
  InferCreationAttributes<City>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare city_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
  })
  declare city: string;

  @Column({
    type: DataType.STRING,
  })
  declare zip: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  declare longitude: null | number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  declare latitude: null | number;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;
}
