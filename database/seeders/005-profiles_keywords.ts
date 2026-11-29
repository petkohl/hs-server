import type { Seed } from 'database/seed';

import { Keyword } from 'database/models/profile/keyword';
import { Profile } from 'database/models/profile/profile';
import generateJunctionArray from 'database/seeders/data/generateJunctionArray';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const data = await generateJunctionArray({
        entity_a: Profile,
        entity_b: Keyword,
        entity_a_id: 'profile_id',
        entity_b_id: 'keyword_id',
        min: 3,
        max: 6,
        transaction,
      });

      if (data.length === 0) {
        console.log('⏭️ Skipping profiles_keywords seeder - no data to insert');
        return;
      }

      await queryInterface.bulkInsert(
        { tableName: 'profiles_keywords', schema: 'profile' },
        data,
        { transaction, ignoreDuplicates: true }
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
        { tableName: 'profiles_keywords', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
