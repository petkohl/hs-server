import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.removeColumn('personal_data', 'disability_status', {
      transaction,
    });
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      'personal_data',
      'disability_status',
      {
        type: DataType.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
      { transaction }
    );
  });
};

