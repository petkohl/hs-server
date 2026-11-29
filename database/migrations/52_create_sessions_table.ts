import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'sessions',
      {
        session_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        course_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'courses',
            key: 'course_id',
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        trainer_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'trainers',
            key: 'trainer_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        title: {
          type: DataType.STRING(255),
          allowNull: true,
          comment: 'Session-spezifischer Titel, optional',
        },
        session_date_start: {
          type: DataType.DATE,
          allowNull: false,
        },
        session_date_end: {
          type: DataType.DATE,
          allowNull: false,
        },
        location: {
          type: DataType.STRING(255),
          allowNull: true,
        },
        location_type: {
          type: DataType.ENUM('onsite', 'online', 'hybrid'),
          allowNull: true,
        },
        meeting_link: {
          type: DataType.STRING(500),
          allowNull: true,
          comment: 'Zoom, Teams, etc.',
        },
        max_participants: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'Überschreibt Course max_participants wenn gesetzt',
        },
        current_participants: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        status: {
          type: DataType.ENUM('planned', 'confirmed', 'ongoing', 'completed', 'cancelled'),
          allowNull: false,
          defaultValue: 'planned',
        },
        notes: {
          type: DataType.TEXT,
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

    await queryInterface.addIndex('sessions', ['course_id'], { transaction });
    await queryInterface.addIndex('sessions', ['trainer_id'], { transaction });
    await queryInterface.addIndex('sessions', ['session_date_start'], { transaction });
    await queryInterface.addIndex('sessions', ['status'], { transaction });
  });
  console.log('Created sessions table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('sessions', { transaction });
  });
  console.log('Dropped sessions table');
};
