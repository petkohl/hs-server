import type { Seed } from 'database/seed';

import { SEED_COUNT } from 'config/secrets';
import { SEED_AMOUNT_MB } from 'config/secrets';
import generateMBUsers from 'database/seeders/data/generators/mb_users';

// import generateUsers from './data/generators/users';

const count = parseInt(SEED_COUNT) || 15;
const seedAmountMB = (SEED_AMOUNT_MB as 'large' | 'small') || 'small';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  const data = generateMBUsers(seedAmountMB);
  // const mockdata = generateUsers(count);
  const users = data.map((entry) => entry.user);
  const preferences = data.map((entry) => entry.preferences);
  const profiles = data.map((entry) => entry.profile);
  const avatars = data.map((entry) => entry.avatar);

  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert({ tableName: 'users' }, users, {
        transaction,
      });

      await queryInterface.bulkInsert(
        { tableName: 'preferences' },
        preferences,
        { transaction }
      );
      await queryInterface.bulkInsert({ tableName: 'avatars' }, avatars, {
        transaction,
      });
      await queryInterface.bulkInsert(
        { tableName: 'profiles', schema: 'profile' },
        profiles,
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
      await queryInterface.bulkDelete({ tableName: 'users' }, null, {
        transaction,
      });
      await queryInterface.bulkDelete({ tableName: 'preferences' }, null, {
        transaction,
      });
      await queryInterface.bulkDelete({ tableName: 'avatars' }, null, {
        transaction,
      });
      await queryInterface.bulkDelete(
        { tableName: 'profiles', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
