import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // First create the ENUM type for target_role
      await queryInterface.sequelize.query(
        `CREATE TYPE "enum_notifications_target_role" AS ENUM ('employee', 'hr')`,
        { transaction }
      );

      await queryInterface.createTable(
        { tableName: 'notifications' },
        {
          notification_id: {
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
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          type: {
            type: DataType.ENUM(
              'goal_agreement_created',
              'goal_agreement_completed',
              'pip_created',
              'pip_completed',
              'interim_review_due',
              'final_review_due',
              'goal_agreement_template_available',
              'people_principle_feedback_request',
              'people_principle_feedback_received',
              'potential_assessment_submitted',
              'potential_assessment_hr_submitted',
              'potential_assessment_hr_approved',
              'okr_invitation_received',
              'okr_key_result_created',
              'okr_key_result_submitted',
              'okr_key_result_approved',
              'okr_key_result_rejected',
              'okr_key_result_edited',
              'okr_key_result_deleted',
              'okr_key_result_rated',
              'filter_shared'
            ),
            allowNull: false,
          },
          target_role: {
            type: DataType.ENUM('employee', 'hr'),
            allowNull: true,
          },
          title: {
            type: DataType.STRING,
            allowNull: false,
          },
          message: {
            type: DataType.TEXT,
            allowNull: false,
          },
          data: {
            type: DataType.JSON,
            allowNull: true,
          },
          is_read: {
            type: DataType.BOOLEAN,
            defaultValue: false,
          },
          read_at: {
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

      // Add indexes
      await queryInterface.addIndex(
        { tableName: 'notifications' },
        ['user_id'],
        { transaction }
      );
      await queryInterface.addIndex(
        { tableName: 'notifications' },
        ['is_read'],
        { transaction }
      );
      await queryInterface.addIndex(
        { tableName: 'notifications' },
        ['created_at'],
        { transaction }
      );
      await queryInterface.addIndex(
        { tableName: 'notifications' },
        ['target_role'],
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
      await queryInterface.dropTable(
        { tableName: 'notifications' },
        { transaction, cascade: true }
      );

      // Drop the ENUM type for target_role
      await queryInterface.sequelize.query(
        `DROP TYPE "enum_notifications_target_role"`,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
