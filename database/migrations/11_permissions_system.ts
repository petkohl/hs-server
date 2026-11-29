import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      { tableName: 'permissions' },
      {
        permission_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: { type: DataType.STRING, unique: true, allowNull: false },
        description: { type: DataType.STRING },
      },
      { transaction }
    );
    await queryInterface.createTable(
      { tableName: 'user_permissions' },
      {
        user_id: { type: DataType.INTEGER, allowNull: false, primaryKey: true },
        permission_id: {
          type: DataType.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        context_type: { type: DataType.STRING, allowNull: true },
        context_id: { type: DataType.INTEGER, allowNull: true },
      },
      { transaction }
    );
    await queryInterface.createTable(
      { tableName: 'profile_shares' },
      {
        profile_id: { type: DataType.INTEGER, allowNull: false },
        target_user_id: { type: DataType.INTEGER, allowNull: false },
        permission: { type: DataType.STRING, allowNull: false },
      },
      { transaction }
    );
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable(
      { tableName: 'profile_shares' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'user_permissions' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'permissions' },
      { transaction, cascade: true }
    );
  });
};
