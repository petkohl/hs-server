import type { Migration } from '../migrate.ts';
import { DataType } from 'sequelize-typescript';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  const transaction = await sequelize.transaction();

  try {
    await queryInterface.createTable(
      'course_managers',
      {
        course_manager_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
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
        role: {
          type: DataType.ENUM('owner', 'co_manager'),
          allowNull: false,
          defaultValue: 'co_manager',
          comment: 'Owner = Hauptverantwortlicher, Co-Manager = Mitverwalter',
        },
        can_edit_sessions: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'Kann Sessions erstellen/bearbeiten',
        },
        can_manage_participants: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'Kann Teilnehmer verwalten',
        },
        can_add_managers: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          comment: 'Kann andere Manager hinzufügen',
        },
        notes: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Interne Notizen zur Rollenzuweisung',
        },
        created_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updated_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
        },
      },
      { transaction }
    );

    // Unique constraint: Ein User kann nur einmal Manager eines Kurses sein
    await queryInterface.addConstraint('course_managers', {
      fields: ['course_id', 'user_id'],
      type: 'unique',
      name: 'unique_course_user_manager',
      transaction,
    });

    // Index für schnellere Abfragen
    await queryInterface.addIndex('course_managers', ['course_id'], {
      name: 'idx_course_managers_course_id',
      transaction,
    });

    await queryInterface.addIndex('course_managers', ['user_id'], {
      name: 'idx_course_managers_user_id',
      transaction,
    });

    await queryInterface.addIndex('course_managers', ['role'], {
      name: 'idx_course_managers_role',
      transaction,
    });

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  const transaction = await sequelize.transaction();

  try {
    await queryInterface.dropTable('course_managers', { transaction });
    
    // Drop ENUM type
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_course_managers_role";',
      { transaction }
    );

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

