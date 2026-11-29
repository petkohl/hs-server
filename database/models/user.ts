import type {
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import {
  BeforeSave,
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  DefaultScope,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Avatar } from './avatar';
import { Company } from './company';
import { Permission } from './permission';
import { Position } from './position';
import { Preferences } from './preferences';
import { Profile } from './profile/profile';
import { UserPermission } from './user_permission';
import { UsersPosition } from './users_position';
import { PersonalData } from './hr_admin/personal_data';
import { EmploymentData } from './hr_admin/employment_data';
import { ContractData } from './hr_admin/contract_data';

@DefaultScope(() => ({
  attributes: {
    exclude: [
      'password',
      'reset_password_token',
      'reset_password_expire',
      'modules',
      'created_at',
      'updated_at',
    ],
  },
  include: [{ model: Avatar }],
}))
@Scopes(() => ({
  login: { attributes: ['user_id', 'email', 'password'] },
  getMe: {
    attributes: [
      'user_id',
      'email',
      'first_name',
      'last_name',
      'gender',
      'last_login',
      'last_logout',
      'current_login_type',
      'kind',
      'area',
    ],
    include: [
      {
        model: Preferences,
        attributes: ['language', 'theme', 'left_drawer', 'show_help'],
      },
      { model: Avatar },
      { model: Company, attributes: ['company_id', 'name', 'presentation'] },
      { model: Profile, include: [{ association: 'cv' }] },
    ],
  },
  getUser: {
    attributes: ['user_id', 'email', 'first_name', 'last_name', 'gender'],
    include: [{ model: Avatar }, { model: Company }, { model: Profile }],
  },
}))
@Table({
  schema: 'public',
  tableName: 'users',
  modelName: 'user',
  name: { singular: 'user', plural: 'users' },
  indexes: [
    {
      unique: true,
      fields: ['email'],
    },
  ],
})
export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User> & {
    avatar: CreationAttributes<Avatar>;
    company?: CreationAttributes<Company>;
    preferences: CreationAttributes<Preferences>;
    profile: CreationAttributes<Profile>;
  }
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    field: 'user_id',
  })
  declare user_id: CreationOptional<number>;

  @ForeignKey(() => Company)
  @Column({ type: DataType.INTEGER })
  declare company_id?: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
    unique: true,
    allowNull: false,
    validate: { isEmail: true },
  })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare password: string;

  @Column(DataType.STRING)
  declare first_name?: string;

  @Column(DataType.STRING)
  declare last_name?: string;

  @Column({ type: DataType.ENUM('employee', 'hr'), allowNull: false })
  declare kind: 'employee' | 'hr';

  @Column({ type: DataType.ENUM('male', 'female', 'diverse') })
  declare gender?: 'diverse' | 'female' | 'male';

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare level: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare area: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare structure_code: string;

  // @Column({ type: DataType.STRING, allowNull: true })
  // declare company_code: string;

  // @Column({ type: DataType.STRING, allowNull: false })
  // declare plant_1: string;

  // @Column({ type: DataType.STRING, allowNull: false })
  // declare plant_2: string;

  @Column(DataType.DATE)
  declare last_login?: Date;

  @Column(DataType.DATE)
  declare last_logout?: Date;

  // Temporäre Session-Felder für Dual-Role-System
  // Diese werden dynamisch gesetzt und sind nicht im Model definiert

  @Column({ type: DataType.ARRAY(DataType.STRING), allowNull: false })
  declare modules: string[];

  @Column({ type: DataType.STRING, allowNull: true })
  declare current_login_type?: 'employee' | 'hr';

  @Column(DataType.STRING)
  declare reset_password_token?: string;

  @Column(DataType.DATE)
  declare reset_password_expire?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare manager_id?: number;

  // union types necessary for creating with associations
  // see controllers/auth.ts register route
  // not properly documented here: https://sequelize.org/docs/v6/other-topics/typescript
  @HasOne(() => Preferences, 'user_id')
  declare preferences: NonAttribute<Preferences>;

  @HasOne(() => Profile, 'user_id')
  declare profile: NonAttribute<Profile>;

  @HasOne(() => Avatar, 'user_id')
  declare avatar: NonAttribute<Avatar>;

  @HasOne(() => PersonalData, 'user_id')
  declare personal_data: NonAttribute<PersonalData>;

  @HasOne(() => EmploymentData, 'user_id')
  declare employment_data: NonAttribute<EmploymentData>;

  @HasOne(() => ContractData, 'user_id')
  declare contract_data: NonAttribute<ContractData>;

  @BelongsTo(() => Company, 'company_id')
  declare company: NonAttribute<Company>;

  @HasMany(() => UserPermission, 'user_id')
  declare userPermissions: NonAttribute<UserPermission[]>;

  @BelongsToMany(
    () => Permission,
    () => UserPermission,
    'user_id',
    'permission_id'
  )
  declare permissions: NonAttribute<Permission[]>;

  @BelongsTo(() => User, 'manager_id')
  declare manager: NonAttribute<User>;

  @HasMany(() => User, 'manager_id')
  declare directReports: NonAttribute<User[]>;

  @BelongsToMany(() => Position, () => UsersPosition, 'user_id', 'position_id')
  declare positions: NonAttribute<Position[]>;

  public hashPassword(password: string): string {
    const salt = bcrypt.genSaltSync();
    return bcrypt.hashSync(password, salt);
  }

  @BeforeSave
  static hashPasswordHook(instance: User) {
    if (instance.changed('password')) {
      instance.password = instance.hashPassword(instance.password);
    }
  }

  public comparePassword(
    enteredPassword: string,
    callback: (err: Error | null, isMatch: boolean) => void
  ): void {
    bcrypt.compare(enteredPassword, this.password, callback);
  }

  public getResetPasswordToken(): string {
    const resetToken = crypto.randomBytes(20).toString('hex');
    this.reset_password_token = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    this.reset_password_expire = new Date(Date.now() + 10 * 60 * 1000);
    return resetToken;
  }
}
