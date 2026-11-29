import type { Migration } from 'database/migrate';

export const up: Migration = async ({ context: { queryInterface, DataType } }) => {
  await queryInterface.createTable('users_positions', {
    user_position_id: {
      type: DataType.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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
    position_id: {
      type: DataType.INTEGER,
      allowNull: false,
      references: {
        model: 'positions',
        key: 'position_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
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
  await queryInterface.addIndex('users_positions', ['user_id']);
  await queryInterface.addIndex('users_positions', ['position_id']);
  
  // Add unique constraint to prevent duplicate assignments
  await queryInterface.addConstraint('users_positions', {
    fields: ['user_id', 'position_id'],
    type: 'unique',
    name: 'unique_user_position',
  });
};

export const down: Migration = async ({ context: { queryInterface } }) => {
  await queryInterface.dropTable('users_positions', { cascade: true });
};

