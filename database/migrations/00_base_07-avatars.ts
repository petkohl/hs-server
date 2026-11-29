import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        { tableName: 'avatars' },
        {
          avatar_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          type: {
            type: DataType.ENUM('initials', 'image'),
          },
          initials: {
            type: DataType.STRING,
          },
          filename: {
            type: DataType.STRING,
          },
          user_color: {
            type: DataType.STRING,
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
        { tableName: 'avatars' },
        { transaction, cascade: true }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
