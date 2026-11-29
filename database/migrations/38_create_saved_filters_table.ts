import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      { tableName: 'saved_filters' },
      {
        filter_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        created_by_user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'User who created this filter',
        },
        name: {
          type: DataType.STRING,
          allowNull: false,
          comment: 'Name of the saved filter',
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Optional description of the filter',
        },
        filter_data: {
          type: DataType.JSON,
          allowNull: false,
          comment: 'Filter configuration data',
        },
        is_shared: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          comment: 'Whether this filter is shared with other HR users',
        },
        shared_with_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'User this filter was shared with (for individual sharing)',
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        filter_type: {
          type: DataType.ENUM('potential', 'goal_agreement', 'profiles', 'hr_admin', 'courses', 'time_attendance'),
          allowNull: false,
          defaultValue: 'potential',
          comment: 'Type of filter (which page it applies to)',
        },
        usage_count: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 0,
          comment: 'Number of times this filter has been used',
        },
        last_used_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Date when the filter was last used',
        },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    // Add foreign key constraint
    await queryInterface.addConstraint('saved_filters', {
      fields: ['created_by_user_id'],
      type: 'foreign key',
      name: 'fk_saved_filters_created_by_user_id',
      references: {
        table: 'users',
        field: 'user_id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    // Add indexes
    await queryInterface.addIndex('saved_filters', ['created_by_user_id'], {
      transaction,
    });
    await queryInterface.addIndex('saved_filters', ['is_shared'], {
      transaction,
    });
    await queryInterface.addIndex('saved_filters', ['filter_type'], {
      transaction,
    });
  });
  console.log('Created saved_filters table');
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('saved_filters', { transaction });
  });
  console.log('Dropped saved_filters table');
};
