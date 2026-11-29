import type { Seed } from '../seed.ts';

export const up: Seed = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // insert seeder code here
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // insert seeder code here
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
