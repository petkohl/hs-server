import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        { tableName: 'cities' },
        {
          city_id: {
            type: DataType.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          city: {
            type: DataType.STRING,
          },
          longitude: {
            type: DataType.FLOAT,
          },
          latitude: {
            type: DataType.FLOAT,
          },
          zip: { type: DataType.STRING },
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
        { tableName: 'cities' },
        { transaction, cascade: true }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
