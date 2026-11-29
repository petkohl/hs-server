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
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from './user';

export enum PrincipleLevel {
  LEADERSHIP = 'LEADERSHIP',
  STAFF = 'STAFF',
}

@Table({
  modelName: 'PeoplePrinciple',
  tableName: 'people_principles',
  schema: 'public',
  name: {
    singular: 'people_principle',
    plural: 'people_principles',
  },
})
export class PeoplePrinciple extends Model<
  InferAttributes<PeoplePrinciple>,
  InferCreationAttributes<PeoplePrinciple>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare principle_id: CreationOptional<number>;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
    comment:
      'Unique identifier for the principle (e.g., "purpose_driven", "learning")',
  })
  declare principle_key: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment:
      'Display name of the principle (e.g., "Purpose-Driven", "Learning")',
  })
  declare principle_name: string;

  @Column({
    type: DataType.ENUM(...Object.values(PrincipleLevel)),
    allowNull: false,
    comment: 'Level of the principle - STAFF or LEADERSHIP',
  })
  declare level: PrincipleLevel;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    comment: 'Description of the principle for the specific level',
  })
  declare description: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Order/sequence for displaying principles',
  })
  declare sort_order: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: 'Whether this principle is active and should be displayed',
  })
  declare is_active: boolean;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen - PeoplePrinciple hat keine direkten User-Beziehungen
  // Die Beziehungen sind in PeoplePrincipleRating und PeoplePrincipleInvitation definiert
}

// Flexible Konfiguration der People Principles
// Diese können einfach angepasst werden, ohne das Modell zu ändern
export const PEOPLE_PRINCIPLES_CONFIG = {
  PURPOSE_DRIVEN: {
    key: 'purpose_driven',
    name: 'Purpose-Driven',
    staff: 'Is purpose-driven.',
    leadership:
      'Provides sense and purpose by explaining the background of decisions and responsibilities.',
    sortOrder: 1,
  },
  LEARNING: {
    key: 'learning',
    name: 'Learning',
    staff:
      'Seeks feedback, offers feedback and learns from successes as well as mistakes and failures.',
    leadership:
      'Seeks feedback, offers feedback and learns from successes as well as mistakes and failures.',
    sortOrder: 2,
  },
  PIONEERING_SPIRIT: {
    key: 'pioneering_spirit',
    name: 'Pioneering Spirit',
    staff:
      'Actively seeks innovative and future-oriented solutions and, after consideration, shows the courage to take risks.',
    leadership:
      'Actively seeks innovative and future-oriented solutions and, after consideration, shows the courage to take risks.',
    sortOrder: 3,
  },
  AGILITY: {
    key: 'agility',
    name: 'Agility',
    staff: 'Supports a culture of change and adapts quickly to change.',
    leadership: 'Fosters a culture of change and adapts quickly to change.',
    sortOrder: 4,
  },
  CO_CREATION: {
    key: 'co_creation',
    name: 'Co-Creation',
    staff:
      'Supports an environment ensuring creative and respectful cooperation in which everyone feels encouraged to contribute.',
    leadership:
      'Fosters an environment ensuring creative and respectful cooperation in which everyone feels encouraged to contribute.',
    sortOrder: 5,
  },
  CUSTOMER_ORIENTATION: {
    key: 'customer_orientation',
    name: 'Customer Orientation',
    staff: 'Puts the customer first.',
    leadership: 'Puts the customer first.',
    sortOrder: 6,
  },
  DRIVEN_TO_WIN: {
    key: 'driven_to_win',
    name: 'Driven to Win',
    staff:
      'Is determined to deliver the best results and to make tough decisions.',
    leadership:
      'Is determined to deliver the best results and to make tough decisions.',
    sortOrder: 7,
  },
  EMPOWERMENT: {
    key: 'empowerment',
    name: 'Empowerment',
    staff: 'Supports people to be successful and to achieve the best results.',
    leadership:
      'Empowers people to be successful and to achieve the best results.',
    sortOrder: 8,
  },
} as const;

// Hilfsfunktion um alle Principles als Array zu bekommen
export function getAllPeoplePrinciples() {
  return Object.values(PEOPLE_PRINCIPLES_CONFIG);
}

// Hilfsfunktion um ein spezifisches Principle zu bekommen
export function getPeoplePrinciple(key: keyof typeof PEOPLE_PRINCIPLES_CONFIG) {
  return PEOPLE_PRINCIPLES_CONFIG[key];
}

// Bewertungsskala für People Principles (1-5)
export const PEOPLE_PRINCIPLES_RATING_SCALE = {
  1: {
    value: 1,
    label: 'Wenig vorhanden',
    description: 'Das Prinzip ist kaum oder gar nicht ausgeprägt',
    color: '#EF4444', // Rot
  },
  2: {
    value: 2,
    label: 'Teilweise vorhanden',
    description: 'Das Prinzip ist in Ansätzen erkennbar',
    color: '#F97316', // Orange
  },
  3: {
    value: 3,
    label: 'Mäßig vorhanden',
    description: 'Das Prinzip ist durchschnittlich ausgeprägt',
    color: '#EAB308', // Gelb
  },
  4: {
    value: 4,
    label: 'Gut vorhanden',
    description: 'Das Prinzip ist gut erkennbar und umgesetzt',
    color: '#22C55E', // Grün
  },
  5: {
    value: 5,
    label: 'Voll vorhanden',
    description:
      'Das Prinzip ist vollständig ausgeprägt und vorbildlich umgesetzt',
    color: '#10B981', // Dunkelgrün
  },
} as const;

export function getRatingByValue(value: 1 | 2 | 3 | 4 | 5) {
  return PEOPLE_PRINCIPLES_RATING_SCALE[value];
}

export function getRatingColor(value: 1 | 2 | 3 | 4 | 5) {
  return PEOPLE_PRINCIPLES_RATING_SCALE[value].color;
}

export function getRatingLabel(value: 1 | 2 | 3 | 4 | 5) {
  return PEOPLE_PRINCIPLES_RATING_SCALE[value].label;
}

// Hilfsfunktionen für die Bewertungsskala
export function getRatingScale() {
  return Object.values(PEOPLE_PRINCIPLES_RATING_SCALE);
}

// People Principle Bewertungen
@Table({
  modelName: 'PeoplePrincipleRating',
  tableName: 'people_principle_ratings',
  schema: 'public',
  name: {
    singular: 'people_principle_rating',
    plural: 'people_principle_ratings',
  },
})
export class PeoplePrincipleRating extends Model<
  InferAttributes<PeoplePrincipleRating>,
  InferCreationAttributes<PeoplePrincipleRating>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare rating_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'ID of the user being evaluated',
  })
  declare evaluated_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'ID of the user doing the evaluation',
  })
  declare evaluator_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'ID of the principle being rated',
  })
  declare principle_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Year of the evaluation (e.g., 2024)',
  })
  declare year?: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
    comment: 'Rating value from 1 (wenig vorhanden) to 5 (voll vorhanden)',
  })
  declare rating_value: 1 | 2 | 3 | 4 | 5;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Optional comment explaining the rating',
  })
  declare comment?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment:
      'Whether this is a self-evaluation (true) or evaluation by others (false)',
  })
  declare is_self_evaluation: boolean;

  @Column({
    type: DataType.ENUM('PENDING', 'DONE', 'EXPIRED'),
    allowNull: false,
    defaultValue: 'PENDING',
    comment: 'Status of the evaluation invitation',
  })
  declare status: 'DONE' | 'EXPIRED' | 'PENDING';

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'When the evaluation was completed',
  })
  declare completed_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen
  @BelongsTo(() => User, 'evaluated_user_id')
  declare evaluatedUser: NonAttribute<User>;

  @BelongsTo(() => User, 'evaluator_user_id')
  declare evaluator: NonAttribute<User>;

  @BelongsTo(() => PeoplePrinciple, 'principle_id')
  declare principle: NonAttribute<PeoplePrinciple>;
}

// Einladungen für People Principle Bewertungen
@Table({
  modelName: 'PeoplePrincipleInvitation',
  tableName: 'people_principle_invitations',
  schema: 'public',
  name: {
    singular: 'people_principle_invitation',
    plural: 'people_principle_invitations',
  },
})
export class PeoplePrincipleInvitation extends Model<
  InferAttributes<PeoplePrincipleInvitation>,
  InferCreationAttributes<PeoplePrincipleInvitation>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare invitation_id: CreationOptional<number>;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'ID of the user being evaluated',
  })
  declare evaluated_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'ID of the user invited to evaluate',
  })
  declare invited_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'ID of the user who sent the invitation',
  })
  declare invited_by_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Year of the evaluation invitation (e.g., 2024)',
  })
  declare year?: number;

  @Column({
    type: DataType.ENUM('PENDING', 'DONE', 'EXPIRED'),
    allowNull: false,
    defaultValue: 'PENDING',
    comment: 'Status of the invitation',
  })
  declare status: 'DONE' | 'EXPIRED' | 'PENDING';

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'When the invitation expires',
  })
  declare expires_at?: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Optional message with the invitation',
  })
  declare message?: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'When the invitation was completed',
  })
  declare done_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Beziehungen
  @BelongsTo(() => User, 'evaluated_user_id')
  declare evaluatedUser: NonAttribute<User>;

  @BelongsTo(() => User, 'invited_user_id')
  declare invitedUser: NonAttribute<User>;

  @BelongsTo(() => User, 'invited_by_user_id')
  declare invitedByUser: NonAttribute<User>;
}
