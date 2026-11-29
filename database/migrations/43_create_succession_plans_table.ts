import type { Migration } from 'database/migrate';

export const up: Migration = async ({ context: { queryInterface, DataType } }) => {
  await queryInterface.createTable('succession_plans', {
    succession_plan_id: {
      type: DataType.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    position_id: {
      type: DataType.INTEGER,
      allowNull: false,
      comment: 'Position für die ein Nachfolger geplant wird',
      references: {
        model: 'positions',
        key: 'position_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    candidate_user_id: {
      type: DataType.INTEGER,
      allowNull: false,
      comment: 'Kandidat für die Nachfolge',
      references: {
        model: 'users',
        key: 'user_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    priority: {
      type: DataType.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: 'Priorität des Kandidaten (1 = höchste Priorität)',
    },
    rationale: {
      type: DataType.TEXT,
      allowNull: true,
      comment: 'Begründung warum der Kandidat geeignet ist',
    },
    readiness: {
      type: DataType.ENUM('READY_NOW', 'READY_1_2_YEARS', 'READY_3_5_YEARS'),
      allowNull: false,
      defaultValue: 'READY_1_2_YEARS',
      comment: 'Bereitschaft des Kandidaten',
    },
    created_by_user_id: {
      type: DataType.INTEGER,
      allowNull: false,
      comment: 'HR Mitarbeiter der den Plan erstellt hat',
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
  });

  // Add indexes for better performance
  await queryInterface.addIndex('succession_plans', ['position_id']);
  await queryInterface.addIndex('succession_plans', ['candidate_user_id']);
  await queryInterface.addIndex('succession_plans', ['created_by_user_id']);
  
  // Add unique constraint to prevent duplicate candidates for same position
  await queryInterface.addConstraint('succession_plans', {
    fields: ['position_id', 'candidate_user_id'],
    type: 'unique',
    name: 'unique_position_candidate',
  });
};

export const down: Migration = async ({ context: { queryInterface } }) => {
  await queryInterface.dropTable('succession_plans', { cascade: true });
};

