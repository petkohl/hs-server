import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'job_bookmarks',
        {
          bookmark_id: {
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
          user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            comment: 'Mitarbeiter der die Stelle vorgemerkt hat',
          },
          notes: {
            type: DataType.TEXT,
            allowNull: true,
            comment: 'Notizen zur vorgemerkten Stelle',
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

      // Unique constraint: Ein Mitarbeiter kann eine Stelle nur einmal vormerken
      await queryInterface.addConstraint('job_bookmarks', {
        fields: ['job_posting_id', 'user_id'],
        type: 'unique',
        name: 'job_bookmarks_job_posting_user_unique',
        transaction,
      });

      // Indexes for performance
      await queryInterface.addIndex('job_bookmarks', ['job_posting_id'], {
        name: 'idx_job_bookmarks_job_posting_id',
        transaction,
      });

      await queryInterface.addIndex('job_bookmarks', ['user_id'], {
        name: 'idx_job_bookmarks_user_id',
        transaction,
      });
    });
  } catch (error) {
    console.error('Error creating job_bookmarks table:', error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable('job_bookmarks', { transaction });
    });
  } catch (error) {
    console.error('Error dropping job_bookmarks table:', error);
    throw error;
  }
};

