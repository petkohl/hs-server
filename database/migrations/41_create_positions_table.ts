import type { Migration } from 'database/migrate';

export const up: Migration = async ({ context: { queryInterface, DataType } }) => {
  await queryInterface.createTable('positions', {
    position_id: {
      type: DataType.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    position_title: {
      type: DataType.STRING,
      allowNull: false,
      comment: 'Titel der Position',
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
};

export const down: Migration = async ({ context: { queryInterface } }) => {
  await queryInterface.dropTable('positions', { cascade: true });
};

