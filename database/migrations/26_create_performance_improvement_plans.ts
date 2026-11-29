import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'performance_improvement_plans',
        {
          pip_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          employee_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          supervisor_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          department: {
            type: DataType.STRING,
            allowNull: false,
          },
          start_date: {
            type: DataType.DATE,
            allowNull: false,
          },
          end_date: {
            type: DataType.DATE,
            allowNull: false,
          },
          duration_days: {
            type: DataType.INTEGER,
            allowNull: false,
          },
          background: {
            type: DataType.TEXT,
            allowNull: false,
          },
          performance_deficits: {
            type: DataType.JSONB,
            allowNull: false,
          },
          improvement_goals: {
            type: DataType.JSONB,
            allowNull: false,
          },
          support_measures: {
            type: DataType.JSONB,
            allowNull: false,
          },
          interim_review_date: {
            type: DataType.DATE,
            allowNull: true,
          },
          final_review_date: {
            type: DataType.DATE,
            allowNull: true,
          },
          measurement_criteria: {
            type: DataType.TEXT,
            allowNull: true,
          },
          consequences: {
            type: DataType.TEXT,
            allowNull: false,
          },
          employee_signature_date: {
            type: DataType.DATE,
            allowNull: true,
          },
          supervisor_signature_date: {
            type: DataType.DATE,
            allowNull: true,
          },
          hr_signature_date: {
            type: DataType.DATE,
            allowNull: true,
          },
          status: {
            type: DataType.ENUM('DRAFT', 'ACTIVE', 'COMPLETED', 'TERMINATED'),
            allowNull: false,
            defaultValue: 'DRAFT',
          },
          created_at: {
            type: DataType.DATE,
            allowNull: false,
            defaultValue: DataType.NOW,
          },
          updated_at: {
            type: DataType.DATE,
            allowNull: false,
            defaultValue: DataType.NOW,
          },
        },
        { transaction }
      );

      // Add pip_created_at to user_instances table
      await queryInterface.addColumn(
        { tableName: 'user_instances' },
        'pip_created_at',
        {
          type: DataType.DATE,
          allowNull: true,
        },
        { transaction }
      );

      // Add indexes
      await queryInterface.addIndex(
        'performance_improvement_plans',
        ['employee_id'],
        { transaction }
      );
      await queryInterface.addIndex(
        'performance_improvement_plans',
        ['supervisor_id'],
        { transaction }
      );
      await queryInterface.addIndex(
        'performance_improvement_plans',
        ['status'],
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Remove pip_created_at from user_instances table
      await queryInterface.removeColumn(
        { tableName: 'user_instances' },
        'pip_created_at',
        { transaction }
      );

      await queryInterface.dropTable('performance_improvement_plans', {
        transaction,
        cascade: true,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
