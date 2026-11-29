import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        { tableName: 'preferences' },
        {
          preferences_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          theme: {
            type: DataType.STRING,
          },
          language: {
            type: DataType.STRING,
          },
          left_drawer: {
            type: DataType.STRING,
          },
          show_help: {
            type: DataType.BOOLEAN,
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable(
        { tableName: 'preferences' },
        { transaction, cascade: true }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
