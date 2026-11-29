import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // 1. Create job_applications table
      await queryInterface.createTable(
        'job_applications',
        {
          job_application_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          job_posting_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'job_postings',
              key: 'job_posting_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Referenz zur Stellenausschreibung',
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
            comment: 'Mitarbeiter der die Stelle geliked hat',
          },
          motivation_text: {
            type: DataType.TEXT,
            allowNull: true,
            comment: 'Warum interessiert sich der Mitarbeiter für diese Stelle',
          },
          status: {
            type: DataType.ENUM('liked', 'withdrawn'),
            allowNull: false,
            defaultValue: 'liked',
            comment: 'Status der Bewerbung',
          },
          priority: {
            type: DataType.INTEGER,
            allowNull: true,
            comment: 'Priorität des Bewerbers (1 = höchste, 2 = mittel, 3 = niedrig)',
            validate: {
              min: 1,
              max: 3,
            },
          },
          sort_order: {
            type: DataType.INTEGER,
            allowNull: true,
            comment: 'Sortierreihenfolge innerhalb einer Priorität (niedrigere Zahl = höhere Position)',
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

      // Unique constraint: Ein Mitarbeiter kann eine Stelle nur einmal liken
      await queryInterface.addConstraint('job_applications', {
        fields: ['job_posting_id', 'user_id'],
        type: 'unique',
        name: 'job_applications_job_posting_user_unique',
        transaction,
      });

      // Indexes for performance
      await queryInterface.addIndex('job_applications', ['job_posting_id'], {
        name: 'idx_job_applications_job_posting_id',
        transaction,
      });

      await queryInterface.addIndex('job_applications', ['user_id'], {
        name: 'idx_job_applications_user_id',
        transaction,
      });

      await queryInterface.addIndex('job_applications', ['status'], {
        name: 'idx_job_applications_status',
        transaction,
      });

      await queryInterface.addIndex('job_applications', ['priority'], {
        name: 'job_applications_priority_idx',
        transaction,
      });

      await queryInterface.addIndex(
        'job_applications',
        ['job_posting_id', 'priority', 'sort_order'],
        {
          name: 'job_applications_sort_order_idx',
          transaction,
        }
      );

      // 2. Create job_application_likes table (HR likes on applications)
      await queryInterface.createTable(
        'job_application_likes',
        {
          like_id: {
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
          hr_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'HR Mitarbeiter der den Kandidaten geliked hat',
          },
          created_at: {
            type: DataType.DATE,
            allowNull: false,
            defaultValue: DataType.NOW,
          },
        },
        { transaction }
      );

      // Unique constraint: Ein HR kann eine Bewerbung nur einmal liken
      await queryInterface.addConstraint('job_application_likes', {
        fields: ['job_application_id', 'hr_user_id'],
        type: 'unique',
        name: 'job_application_likes_application_hr_unique',
        transaction,
      });

      // Indexes for performance
      await queryInterface.addIndex('job_application_likes', ['job_application_id'], {
        name: 'idx_job_application_likes_job_application_id',
        transaction,
      });

      await queryInterface.addIndex('job_application_likes', ['hr_user_id'], {
        name: 'idx_job_application_likes_hr_user_id',
        transaction,
      });

      // 3. Create job_application_matches table
      await queryInterface.createTable(
        'job_application_matches',
        {
          match_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          job_application_id: {
            type: DataType.INTEGER,
            allowNull: false,
            unique: true,
            references: {
              model: 'job_applications',
              key: 'job_application_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Referenz zur Bewerbung (1:1 Beziehung)',
          },
          matched_at: {
            type: DataType.DATE,
            allowNull: false,
            defaultValue: DataType.NOW,
            comment: 'Wann das Match entstanden ist',
          },
          status: {
            type: DataType.ENUM(
              'matched',
              'interview_scheduled',
              'interview_completed',
              'rejected',
              'accepted'
            ),
            allowNull: false,
            defaultValue: 'matched',
            comment: 'Status des Matches',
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

      // Indexes for performance
      await queryInterface.addIndex('job_application_matches', ['status'], {
        name: 'idx_job_application_matches_status',
        transaction,
      });

      await queryInterface.addIndex('job_application_matches', ['matched_at'], {
        name: 'idx_job_application_matches_matched_at',
        transaction,
      });

      // 4. Create job_interviews table
      await queryInterface.createTable(
        'job_interviews',
        {
          interview_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          match_id: {
            type: DataType.INTEGER,
            allowNull: true, // Allow null if interview is created directly from job application
            references: {
              model: 'job_application_matches',
              key: 'match_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Referenz zum Match (optional)',
          },
          job_application_id: {
            type: DataType.INTEGER,
            allowNull: true, // Allow null if interview is created from match
            references: {
              model: 'job_applications',
              key: 'job_application_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Direkte Referenz zur Bewerbung (optional, falls kein Match existiert)',
          },
          scheduled_at: {
            type: DataType.DATE,
            allowNull: false,
            comment: 'Geplantes Datum und Zeit des Interviews',
          },
          location: {
            type: DataType.STRING(255),
            allowNull: true,
            comment: 'Ort des Interviews',
          },
          interview_type: {
            type: DataType.ENUM('phone', 'video', 'in_person'),
            allowNull: false,
            defaultValue: 'in_person',
            comment: 'Art des Interviews',
          },
          status: {
            type: DataType.ENUM('scheduled', 'completed', 'cancelled', 'rescheduled'),
            allowNull: false,
            defaultValue: 'scheduled',
            comment: 'Status des Interviews',
          },
          notes: {
            type: DataType.TEXT,
            allowNull: true,
            comment: 'Notizen zum Interview',
          },
          created_by: {
            type: DataType.INTEGER,
            allowNull: true,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
            comment: 'Wer hat das Interview erstellt',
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

      // Indexes for performance
      await queryInterface.addIndex('job_interviews', ['match_id'], {
        name: 'idx_job_interviews_match_id',
        transaction,
      });

      await queryInterface.addIndex('job_interviews', ['scheduled_at'], {
        name: 'idx_job_interviews_scheduled_at',
        transaction,
      });

      await queryInterface.addIndex('job_interviews', ['status'], {
        name: 'idx_job_interviews_status',
        transaction,
      });

      await queryInterface.addIndex('job_interviews', ['created_by'], {
        name: 'idx_job_interviews_created_by',
        transaction,
      });

      await queryInterface.addIndex('job_interviews', ['job_application_id'], {
        name: 'idx_job_interviews_job_application_id',
        transaction,
      });
    });
  } catch (error) {
    console.error('Error creating job application system tables:', error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Drop tables in reverse order (due to foreign keys)
      await queryInterface.dropTable('job_interviews', { transaction });
      await queryInterface.dropTable('job_application_matches', { transaction });
      await queryInterface.dropTable('job_application_likes', { transaction });
      await queryInterface.dropTable('job_applications', { transaction });

      // Drop ENUM types
      await queryInterface.sequelize.query(
        `DROP TYPE IF EXISTS "enum_job_applications_status";`,
        { transaction }
      );
      await queryInterface.sequelize.query(
        `DROP TYPE IF EXISTS "enum_job_application_matches_status";`,
        { transaction }
      );
      await queryInterface.sequelize.query(
        `DROP TYPE IF EXISTS "enum_job_interviews_interview_type";`,
        { transaction }
      );
      await queryInterface.sequelize.query(
        `DROP TYPE IF EXISTS "enum_job_interviews_status";`,
        { transaction }
      );
    });
  } catch (error) {
    console.error('Error dropping job application system tables:', error);
    throw error;
  }
};

