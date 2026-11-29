import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        { tableName: 'users' },
        'company_id',
        {
          type: DataType.INTEGER,
          references: {
            model: 'companies',
            key: 'company_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        { tableName: 'preferences' },
        'user_id',
        {
          type: DataType.INTEGER,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        { tableName: 'avatars' },
        'user_id',
        {
          type: DataType.INTEGER,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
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
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.removeColumn({ tableName: 'users' }, 'company_id', {
        transaction,
      });
      await queryInterface.removeColumn(
        { tableName: 'preferences' },
        'user_id',
        { transaction }
      );
      await queryInterface.removeColumn({ tableName: 'avatars' }, 'user_id', {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
  }
};
