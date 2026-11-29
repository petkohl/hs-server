import type { Seed } from 'database/seed';

import skillsData from 'database/seeders/data/skillsData';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert(
        { tableName: 'skills', schema: 'profile' },
        skillsData,
        { transaction }
      );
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
      await queryInterface.bulkDelete(
        { tableName: 'skills', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
