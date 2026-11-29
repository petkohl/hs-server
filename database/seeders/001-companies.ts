import type { Seed } from 'database/seed.ts';

import companyData from 'database/seeders/data/generators/companies';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert({ tableName: 'companies' }, companyData, {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete({ tableName: 'companies' }, null, {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
