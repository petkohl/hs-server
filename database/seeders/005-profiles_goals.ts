import type { Seed } from 'database/seed';

import { faker } from '@faker-js/faker';
import { Profile } from 'database/models/profile/profile';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const profiles = await Profile.findAll({ transaction });

      const goals = [];

      for (const profile of profiles) {
        const numGoals = faker.number.int({ min: 2, max: 4 });

        for (let i = 0; i < numGoals; i++) {
          goals.push({
            profile_id: profile.profile_id,
            title: faker.lorem.sentence(),
            created_at: new Date(),
            updated_at: new Date(),
          });
        }
      }

      if (goals.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'goals', schema: 'profile' },
          goals,
          { transaction }
        );
      }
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
        { tableName: 'goals', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
