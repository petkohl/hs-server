import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Create job_application_messages table
      await queryInterface.createTable(
        'job_application_messages',
        {
          message_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          job_application_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'job_applications',
              key: 'job_application_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Referenz zur Bewerbung',
          },
          sent_by: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Wer hat die Nachricht gesendet (HR)',
          },
          subject: {
            type: DataType.STRING(255),
            allowNull: true,
            comment: 'Betreff der Nachricht',
          },
          message: {
            type: DataType.TEXT,
            allowNull: false,
            comment: 'Inhalt der Nachricht',
          },
          is_read: {
            type: DataType.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            comment: 'Wurde die Nachricht gelesen?',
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

      // Add indexes for performance
      await queryInterface.addIndex(
        'job_application_messages',
        ['job_application_id'],
        {
          name: 'idx_job_application_messages_job_application_id',
          transaction,
        }
      );

      await queryInterface.addIndex('job_application_messages', ['sent_by'], {
        name: 'idx_job_application_messages_sent_by',
        transaction,
      });

      await queryInterface.addIndex('job_application_messages', ['is_read'], {
        name: 'idx_job_application_messages_is_read',
        transaction,
      });

      await queryInterface.addIndex(
        'job_application_messages',
        ['created_at'],
        {
          name: 'idx_job_application_messages_created_at',
          transaction,
        }
      );
    });
  } catch (error) {
    console.error('Error in migration 66_create_job_application_messages_table:', error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Remove indexes
      await queryInterface.removeIndex(
        'job_application_messages',
        'idx_job_application_messages_created_at',
        { transaction }
      );
      await queryInterface.removeIndex(
        'job_application_messages',
        'idx_job_application_messages_is_read',
        { transaction }
      );
      await queryInterface.removeIndex(
        'job_application_messages',
        'idx_job_application_messages_sent_by',
        { transaction }
      );
      await queryInterface.removeIndex(
        'job_application_messages',
        'idx_job_application_messages_job_application_id',
        { transaction }
      );

      // Remove table
      await queryInterface.dropTable('job_application_messages', {
        transaction,
      });
    });
  } catch (error) {
    console.error(
      'Error in migration 66_create_job_application_messages_table (down):',
      error
    );
    throw error;
  }
};

