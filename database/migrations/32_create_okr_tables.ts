import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      { tableName: 'okr_objectives' },
      {
        objective_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'users',
            key: 'user_id',
          },
        },
        user_instance_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'user_instances',
            key: 'user_instance_id',
          },
        },
        title: {
          type: DataType.STRING,
          allowNull: false,
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        status: {
          type: DataType.ENUM('DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED'),
          allowNull: false,
          defaultValue: 'DRAFT',
        },
        order_index: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        objective_score: {
          type: DataType.FLOAT,
          allowNull: true,
        },
        company_objective_ids: {
          type: DataType.JSON,
          allowNull: true,
          comment: 'Array of company objective IDs that this OKR contributes to',
        },
        last_updated_at: {
          type: DataType.DATE,
          allowNull: true,
        },
        created_at: {
          type: DataType.DATE,
          allowNull: false,
        },
        updated_at: {
          type: DataType.DATE,
          allowNull: false,
        },
      },
      { transaction }
    );

    await queryInterface.createTable(
      { tableName: 'okr_key_results' },
      {
        key_result_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        objective_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'okr_objectives',
            key: 'objective_id',
          },
        },
        title: {
          type: DataType.STRING,
          allowNull: false,
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        measurement_type: {
          type: DataType.ENUM('PERCENTAGE', 'COUNT', 'TIME', 'BOOLEAN'),
          allowNull: false,
          defaultValue: 'COUNT',
        },
        target_value: {
          type: DataType.FLOAT,
          allowNull: false,
        },
        current_value: {
          type: DataType.FLOAT,
          allowNull: true,
          defaultValue: 0,
        },
        progress_score: {
          type: DataType.FLOAT,
          allowNull: true,
        },
        measurement_unit: {
          type: DataType.STRING,
          allowNull: true,
        },
        order_index: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        is_stretch_goal: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        initial_value: {
          type: DataType.FLOAT,
          allowNull: true,
          comment: 'Ausgangswert des Key Results (Nullpunkt für Progress-Berechnung)',
        },
        responsible_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'User who is responsible for this key result (null means objective owner)',
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        status: {
          type: DataType.ENUM('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'NEEDS_REVISION'),
          allowNull: false,
          defaultValue: 'DRAFT',
          comment: 'Status of the key result: DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, NEEDS_REVISION',
        },
        approval_status: {
          type: DataType.ENUM('PENDING', 'APPROVED', 'REJECTED', 'NEEDS_REVISION'),
          allowNull: false,
          defaultValue: 'PENDING',
          comment: 'Genehmigungsstatus des Key Results',
        },
        created_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'User who created this key result',
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        approved_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'User who approved this key result',
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        approved_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'When the key result was approved',
        },
        rejection_reason: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Reason for rejection',
        },
        objective_owner_rating: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'Rating vom Objective-Owner (1-5)',
        },
        objective_owner_rating_comment: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Kommentar zur Bewertung vom Objective-Owner',
        },
        objective_owner_rated_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Zeitpunkt der Bewertung durch den Objective-Owner',
        },
        last_updated_at: {
          type: DataType.DATE,
          allowNull: true,
        },
        created_at: {
          type: DataType.DATE,
          allowNull: false,
        },
        updated_at: {
          type: DataType.DATE,
          allowNull: false,
        },
      },
      { transaction }
    );

    // Add indexes for better performance
    await queryInterface.addIndex('okr_key_results', ['responsible_user_id'], {
      transaction,
    });
    await queryInterface.addIndex('okr_key_results', ['status'], {
      transaction,
    });
    await queryInterface.addIndex('okr_key_results', ['created_by_user_id'], {
      transaction,
    });
    await queryInterface.addIndex('okr_key_results', ['approved_by_user_id'], {
      transaction,
    });
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('okr_key_results', { transaction });
    await queryInterface.dropTable('okr_objectives', { transaction });
  });
};
