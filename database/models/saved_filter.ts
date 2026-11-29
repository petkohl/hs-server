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

import { User } from './user';

export interface FilterData {
  // Allow any additional filter fields
  [key: string]: any;
  assessmentTypes?: string[];
  categories?: string[];
  experience?: string[];
  levels?: number[];
  searchTerm: string;
  // Profile-specific filters
  skills?: string[];
  statuses?: string[];
  structureCodes?: string[];
}

@Table({
  modelName: 'SavedFilter',
  tableName: 'saved_filters',
  schema: 'public',
  name: {
    singular: 'saved_filter',
    plural: 'saved_filters',
  },
})
export class SavedFilter extends Model<
  InferAttributes<SavedFilter>,
  InferCreationAttributes<SavedFilter>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare filter_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'User who created this filter',
  })
  declare created_by_user_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'User this filter was shared with (for individual sharing)',
  })
  declare shared_with_user_id?: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Name of the saved filter',
  })
  declare name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Optional description of the filter',
  })
  declare description?: string;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Filter configuration data',
  })
  declare filter_data: FilterData;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether this filter is shared with other HR users',
  })
  declare is_shared: boolean;

  @Column({
    type: DataType.ENUM(
      'potential',
      'goal_agreement',
      'profiles',
      'hr_admin',
      'courses',
      'recruiting',
      'time_attendance'
    ),
    allowNull: false,
    defaultValue: 'potential',
    comment: 'Type of filter (which page it applies to)',
  })
  declare filter_type:
    | 'courses'
    | 'goal_agreement'
    | 'hr_admin'
    | 'potential'
    | 'profiles'
    | 'recruiting'
    | 'time_attendance';

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of times this filter has been used',
  })
  declare usage_count: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Date when the filter was last used',
  })
  declare last_used_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => User, 'created_by_user_id')
  declare created_by_user: NonAttribute<User>;

  @BelongsTo(() => User, 'shared_with_user_id')
  declare shared_with_user: NonAttribute<User>;

  // Virtual property for sharing info
  declare shared_with_users?: Array<{
    email: string;
    name: string;
    user_id: number;
  }>;

  /**
   * Increment usage count and update last used date
   */
  async incrementUsage(): Promise<void> {
    await this.update({
      usage_count: this.usage_count + 1,
      last_used_at: new Date(),
    });
  }

  /**
   * Check if user can access this filter
   * @param userId User ID to check
   * @param userRole User role (hr or employee)
   * @returns True if user can access the filter
   */
  canAccess(userId: number, userRole: string): boolean {
    // Creator can always access
    if (this.created_by_user_id === userId) {
      return true;
    }

    // User can access if filter was shared with them
    if (this.shared_with_user_id === userId) {
      return true;
    }

    // Only HR users can access shared filters
    if (this.is_shared && userRole === 'hr') {
      return true;
    }

    return false;
  }

  /**
   * Get filter display name with creator info
   * @returns Formatted display name
   */
  getDisplayName(): string {
    if (this.is_shared) {
      return `${this.name} (von ${this.created_by_user?.first_name || 'Unbekannt'})`;
    }
    if (this.shared_with_user_id) {
      return `${this.name} (geteilt von ${this.created_by_user?.first_name || 'Unbekannt'})`;
    }
    return this.name;
  }

  /**
   * Get sharing information for this filter
   * @returns Object with sharing details
   */
  getSharingInfo(): {
    isShared: boolean;
    sharedBy?: { email: string; name: string; user_id: number };
    sharedWith: Array<{ email: string; name: string; user_id: number }>;
  } {
    return {
      isShared: this.shared_with_user_id !== null,
      sharedWith: this.shared_with_users || [],
      sharedBy: this.shared_with_user_id
        ? {
            user_id: this.created_by_user_id,
            name: `${this.created_by_user?.first_name || ''} ${this.created_by_user?.last_name || ''}`.trim(),
            email: this.created_by_user?.email || '',
          }
        : undefined,
    };
  }
}
