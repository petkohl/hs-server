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
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { Profile } from './profile';
import { Skill } from './skill';

@Table({
  schema: 'profile',
  tableName: 'profiles_skills',
  modelName: 'profile_skill',
  name: { singular: 'profile_skill', plural: 'profiles_skills' },
})
export class Profile_Skill extends Model<
  InferAttributes<Profile_Skill>,
  InferCreationAttributes<Profile_Skill>
> {
  @ForeignKey(() => Profile)
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare profile_id: CreationOptional<number>;

  @ForeignKey(() => Skill)
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare skill_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: false,
  })
  declare profile_skill_id: CreationOptional<number>;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => Profile)
  declare profile: NonAttribute<Profile>;

  @BelongsTo(() => Skill)
  declare skill: NonAttribute<Skill>;
}
