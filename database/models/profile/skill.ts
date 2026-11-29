import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsToMany,
  Column,
  DataType,
  HasMany,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Profile } from './profile';
import { Profile_Skill } from './profile_skill';

@Scopes(() => ({
  defaultScope: {
    attributes: { exclude: ['created_at', 'updated_at'] },
  },
}))
@Table({
  schema: 'profile',
  tableName: 'skills',
  modelName: 'skill',
  name: {
    singular: 'skill',
    plural: 'skills',
  },
})
export class Skill extends Model<
  InferAttributes<Skill>,
  InferCreationAttributes<Skill>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  })
  declare skill_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
    unique: true,
  })
  declare title: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsToMany(() => Profile, () => Profile_Skill)
  declare profiles: NonAttribute<Profile[]>;

  @HasMany(() => Profile_Skill)
  declare profile_skills: NonAttribute<Profile_Skill[]>;
}
