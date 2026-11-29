import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'registrations',
      {
        registration_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        session_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'sessions',
            key: 'session_id',
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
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
        },
        registration_date: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
        },
        status: {
          type: DataType.ENUM('registered', 'waitlist', 'confirmed', 'attended', 'cancelled', 'no_show'),
          allowNull: false,
          defaultValue: 'registered',
        },
        attendance_confirmed: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        completion_status: {
          type: DataType.ENUM('not_started', 'in_progress', 'completed', 'failed'),
          allowNull: true,
        },
        certificate_issued: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        certificate_date: {
          type: DataType.DATE,
          allowNull: true,
        },
        notes: {
          type: DataType.TEXT,
          allowNull: true,
        },
        registered_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
          comment: 'Wer hat die Anmeldung vorgenommen',
        },
        cancellation_reason: {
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

    await queryInterface.addConstraint('registrations', {
      fields: ['session_id', 'user_id'],
      type: 'unique',
      name: 'unique_session_user',
      transaction,
    });

    await queryInterface.addIndex('registrations', ['session_id'], { transaction });
    await queryInterface.addIndex('registrations', ['user_id'], { transaction });
    await queryInterface.addIndex('registrations', ['status'], { transaction });
    await queryInterface.addIndex('registrations', ['registered_by_user_id'], { transaction });
  });
  console.log('Created registrations table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('registrations', { transaction });
  });
  console.log('Dropped registrations table');
};
