import type {
  BelongsToManyAddAssociationMixin,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  AutoIncrement,
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  PrimaryKey,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { CV } from './cv/cv';
import { Goal } from './goal';
import { Interest } from './interest';
import { Keyword } from './keyword';
import { Language } from './language';
import { Link } from './link';
import { Profile_Interest } from './profile_interest';
import { Profile_Keyword } from './profile_keyword';
import { Profile_Language } from './profile_language';
import { Profile_Link } from './profile_link';
import { Profile_Skill } from './profile_skill';
import { Skill } from './skill';

@Scopes(() => ({
  lookup: {
    attributes: { include: ['profile_id'] },
  },
  defaultScope: {
    attributes: { include: ['profile_id'] },
    include: [{ model: CV }],
  },
}))
@Table({
  schema: 'profile',
  tableName: 'profiles',
  modelName: 'profile',
  name: { singular: 'profile', plural: 'profiles' },
})
export class Profile extends Model<
  InferAttributes<Profile>,
  InferCreationAttributes<Profile> & { cv: CreationAttributes<CV> }
> {
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare profile_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    unique: true,
    allowNull: false,
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  declare user_id: CreationOptional<number>;

  @Column({ type: DataType.BOOLEAN, defaultValue: false, allowNull: false })
  declare has_profile_pdf: CreationOptional<boolean>;

  @Column({ type: DataType.STRING, allowNull: true })
  declare pdf_filename?: string;

  @Column({
    type: DataType.ENUM('top', 'bottom'),
    defaultValue: 'top',
    allowNull: false,
  })
  declare pdf_position_preference?: 'bottom' | 'top';

  @Column({ type: DataType.TEXT, allowNull: true })
  declare tsvector?: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare tsquery?: string;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @BelongsTo(() => User)
  declare user: NonAttribute<User>;

  @HasOne(() => CV)
  declare cv: NonAttribute<CV>;

  @BelongsToMany(() => Skill, () => Profile_Skill)
  declare skills: NonAttribute<Skill[]>;

  @BelongsToMany(() => Interest, () => Profile_Interest)
  declare interests: NonAttribute<Interest[]>;

  @BelongsToMany(() => Keyword, () => Profile_Keyword)
  declare keywords: NonAttribute<Keyword[]>;

  @BelongsToMany(() => Language, () => Profile_Language)
  declare languages: NonAttribute<Language[]>;
  declare addLanguage: BelongsToManyAddAssociationMixin<Language, number>;

  @BelongsToMany(() => Link, () => Profile_Link)
  declare links: NonAttribute<Link[]>;
  declare addLink: BelongsToManyAddAssociationMixin<Link, number>;

  @HasMany(() => Goal)
  declare goals: NonAttribute<Goal[]>;
}
