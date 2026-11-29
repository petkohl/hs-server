import {
  AllowNull,
  AutoIncrement,
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

import { User } from './user';

// Enum für Potenzial-Kategorien
export enum PotentialCategory {
  DEVELOPMENT_REVIEW_REQUIRED = 'development_review_required',
  GROW_IN_CURRENT_POSITION = 'grow_in_current_position',
  HORIZONTAL_DEVELOPMENT_FOCUS = 'horizontal_development_focus',
  VERTICAL_DEVELOPMENT_FOCUS = 'vertical_development_focus',
}

// Enum für Bewertungstyp
export enum PotentialAssessmentType {
  HR_ASSESSMENT = 'hr_assessment',
  SELF_ASSESSMENT = 'self_assessment',
}

@Table({
  tableName: 'potentials',
  timestamps: true,
})
export class Potential extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare potential_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'User whose potential is being assessed',
  })
  declare user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Year of the potential assessment',
  })
  declare year: number;

  @Column({
    type: DataType.ENUM(...Object.values(PotentialCategory)),
    allowNull: false,
    comment: 'Potential category assigned',
  })
  declare category: PotentialCategory;

  @Column({
    type: DataType.ENUM(...Object.values(PotentialAssessmentType)),
    allowNull: false,
    comment: 'Type of assessment (self or HR)',
  })
  declare assessment_type: PotentialAssessmentType;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Optional comment about the potential assessment',
  })
  declare comment?: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'HR user who made the assessment (null for self-assessments)',
  })
  declare assessed_by_user_id?: number;

  @ForeignKey(() => Potential)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Referenz zur zugehörigen Selbstbewertung (nur für HR-Bewertungen)',
  })
  declare related_self_assessment_id?: number;

  @Column({
    type: DataType.ENUM('DRAFT', 'SUBMITTED', 'APPROVED'),
    allowNull: false,
    defaultValue: 'DRAFT',
    comment: 'Status of the potential assessment',
  })
  declare status: 'APPROVED' | 'DRAFT' | 'SUBMITTED';

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Date when the assessment was submitted',
  })
  declare submitted_at?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Date when the assessment was approved',
  })
  declare approved_at?: Date;

  @CreatedAt
  @Column(DataType.DATE)
  declare created_at: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  declare updated_at: Date;

  // Associations
  @BelongsTo(() => User, 'user_id')
  declare user: User;

  @BelongsTo(() => User, 'assessed_by_user_id')
  declare assessed_by_user?: User;

  @BelongsTo(() => Potential, 'related_self_assessment_id')
  declare relatedSelfAssessment?: Potential;
}

// Helper function to get category display names
export const getCategoryDisplayName = (category: PotentialCategory): string => {
  const displayNames = {
    [PotentialCategory.VERTICAL_DEVELOPMENT_FOCUS]:
      'Vertical Development Focus',
    [PotentialCategory.HORIZONTAL_DEVELOPMENT_FOCUS]:
      'Horizontal Development Focus',
    [PotentialCategory.GROW_IN_CURRENT_POSITION]: 'Grow in Current Position',
    [PotentialCategory.DEVELOPMENT_REVIEW_REQUIRED]:
      'Development Review Required',
  };
  return displayNames[category] || category;
};

// Helper function to get available categories for self-assessment
export const getSelfAssessmentCategories = (): PotentialCategory[] => {
  return [
    PotentialCategory.VERTICAL_DEVELOPMENT_FOCUS,
    PotentialCategory.HORIZONTAL_DEVELOPMENT_FOCUS,
    PotentialCategory.GROW_IN_CURRENT_POSITION,
  ];
};

// Helper function to get available categories for HR assessment
export const getHRAssessmentCategories = (): PotentialCategory[] => {
  return Object.values(PotentialCategory);
};
