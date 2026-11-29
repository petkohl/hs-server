import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        { tableName: 'users' },
        {
          user_id: {
            type: DataType.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          email: {
            type: DataType.STRING,
            unique: true,
            allowNull: false,
          },
          password: {
            type: DataType.STRING,
            allowNull: false,
          },
          first_name: DataType.STRING,
          last_name: DataType.STRING,
          kind: DataType.ENUM('employee', 'hr'),
          gender: DataType.ENUM('male', 'female', 'diverse'),
          level: DataType.INTEGER,
          area: DataType.STRING,
          structure_code: DataType.STRING,
          // company_code: DataType.STRING,
          // plant_1: DataType.STRING,
          // plant_2: DataType.STRING,
          last_login: {
            type: DataType.DATE,
          },
          last_logout: {
            type: DataType.DATE,
          },
          avatar: {
            type: DataType.STRING,
          },
          modules: {
            type: DataType.ARRAY(DataType.STRING),
            allowNull: false,
            // defaultValue: ['dashboard', 'profile'],
          },
          reset_password_token: DataType.STRING,
          reset_password_expire: DataType.DATE,
          current_login_type: DataType.STRING,
          current_permissions: DataType.ARRAY(DataType.STRING),
          manager_id: {
            type: DataType.INTEGER,
            allowNull: true,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onDelete: 'SET NULL',
            onUpdate: 'CASCADE',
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
        { tableName: 'users' },
        { transaction, cascade: true }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
