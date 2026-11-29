import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'job_posting_viewed_candidates',
        {
          viewed_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          job_posting_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'job_postings',
              key: 'job_posting_id',
            },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            comment: 'Referenz zur Stellenausschreibung',
          },
          hr_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            comment: 'HR-User der die Kandidaten angeschaut hat',
          },
          viewed_application_count: {
            type: DataType.INTEGER,
            allowNull: false,
            defaultValue: 0,
            comment: 'Anzahl der Kandidaten, die zuletzt angeschaut wurden',
          },
          viewed_at: {
            type: DataType.DATE,
            allowNull: false,
            defaultValue: DataType.NOW,
            comment: 'Zeitpunkt, wann die Kandidaten zuletzt angeschaut wurden',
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

      // Unique constraint: Ein HR-User kann pro Job Posting nur einen Eintrag haben
      await queryInterface.addConstraint('job_posting_viewed_candidates', {
        fields: ['job_posting_id', 'hr_user_id'],
        type: 'unique',
        name: 'job_posting_viewed_candidates_job_posting_hr_user_unique',
        transaction,
      });

      // Indexes for performance
      await queryInterface.addIndex('job_posting_viewed_candidates', ['job_posting_id'], {
        name: 'idx_job_posting_viewed_candidates_job_posting_id',
        transaction,
      });

      await queryInterface.addIndex('job_posting_viewed_candidates', ['hr_user_id'], {
        name: 'idx_job_posting_viewed_candidates_hr_user_id',
        transaction,
      });
    });
  } catch (error) {
    console.error('Error creating job_posting_viewed_candidates table:', error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable('job_posting_viewed_candidates', { transaction });
    });
  } catch (error) {
    console.error('Error dropping job_posting_viewed_candidates table:', error);
    throw error;
  }
};

