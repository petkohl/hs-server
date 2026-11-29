import type { Seed } from 'database/seed';

import { SEED_COUNT } from 'config/secrets';
import generateCities from 'database/seeders/data/generators/cities';

const count = parseInt(SEED_COUNT) || 15;
const citiesData = generateCities(count);

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert(
        { tableName: 'cities', schema: 'public' },
        citiesData,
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
        { tableName: 'cities', schema: 'public' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
