import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    // Training Modules Table - Haupt-Trainings
    await queryInterface.createTable(
      'training_modules',
      {
        training_module_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        title: {
          type: DataType.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        thumbnail_url: {
          type: DataType.STRING(500),
          allowNull: true,
        },
        estimated_duration_minutes: {
          type: DataType.INTEGER,
          allowNull: true,
        },
        is_active: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        is_mandatory: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        category: {
          type: DataType.STRING(100),
          allowNull: true,
        },
        created_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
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

    // Training Chapters Table - Kapitel innerhalb eines Trainings
    await queryInterface.createTable(
      'training_chapters',
      {
        training_chapter_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        training_module_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'training_modules',
            key: 'training_module_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        title: {
          type: DataType.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        order_index: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        estimated_duration_minutes: {
          type: DataType.INTEGER,
          allowNull: true,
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

    // Training Content Table - Inhalte (Videos, Texte, etc.) innerhalb eines Kapitels
    await queryInterface.createTable(
      'training_content',
      {
        training_content_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        training_chapter_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'training_chapters',
            key: 'training_chapter_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        content_type: {
          type: DataType.ENUM('video', 'text', 'image', 'quiz', 'document'),
          allowNull: false,
        },
        title: {
          type: DataType.STRING(255),
          allowNull: false,
        },
        content: {
          type: DataType.TEXT,
          allowNull: true,
        },
        video_url: {
          type: DataType.STRING(1000),
          allowNull: true,
        },
        video_provider: {
          type: DataType.ENUM('youtube', 'vimeo', 'internal', 'other'),
          allowNull: true,
        },
        image_url: {
          type: DataType.STRING(1000),
          allowNull: true,
        },
        document_url: {
          type: DataType.STRING(1000),
          allowNull: true,
        },
        order_index: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        duration_seconds: {
          type: DataType.INTEGER,
          allowNull: true,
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

    // Training Progress Table - Fortschritt der Mitarbeiter
    await queryInterface.createTable(
      'training_progress',
      {
        training_progress_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        training_module_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'training_modules',
            key: 'training_module_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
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
        training_chapter_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'training_chapters',
            key: 'training_chapter_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        training_content_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'training_content',
            key: 'training_content_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        progress_percentage: {
          type: DataType.DECIMAL(5, 2),
          allowNull: false,
          defaultValue: 0,
        },
        completed_at: {
          type: DataType.DATE,
          allowNull: true,
        },
        started_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
        },
        last_accessed_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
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

    // Training Content Progress Table - Fortschritt einzelner Inhalte
    await queryInterface.createTable(
      'training_content_progress',
      {
        training_content_progress_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        training_content_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'training_content',
            key: 'training_content_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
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
        is_completed: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        video_progress_seconds: {
          type: DataType.INTEGER,
          allowNull: true,
        },
        quiz_score: {
          type: DataType.DECIMAL(5, 2),
          allowNull: true,
        },
        completed_at: {
          type: DataType.DATE,
          allowNull: true,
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

    // Indizes für bessere Performance
    await queryInterface.addIndex(
      'training_chapters',
      ['training_module_id', 'order_index'],
      { transaction }
    );
    await queryInterface.addIndex(
      'training_content',
      ['training_chapter_id', 'order_index'],
      { transaction }
    );
    await queryInterface.addIndex(
      'training_progress',
      ['training_module_id', 'user_id'],
      {
        unique: true,
        name: 'unique_training_progress',
        transaction,
      }
    );
    await queryInterface.addIndex(
      'training_content_progress',
      ['training_content_id', 'user_id'],
      {
        unique: true,
        name: 'unique_content_progress',
        transaction,
      }
    );
  });
  console.log('Created online training tables');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('training_content_progress', { transaction });
    await queryInterface.dropTable('training_progress', { transaction });
    await queryInterface.dropTable('training_content', { transaction });
    await queryInterface.dropTable('training_chapters', { transaction });
    await queryInterface.dropTable('training_modules', { transaction });
  });
  console.log('Dropped online training tables');
};
