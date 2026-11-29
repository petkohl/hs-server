import type { Seed } from 'database/seed';

import { Interest } from 'database/models/profile/interest';
import { Profile } from 'database/models/profile/profile';
import generateJunctionArray from 'database/seeders/data/generateJunctionArray';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const data = await generateJunctionArray({
        entity_a: Profile,
        entity_b: Interest,
        entity_a_id: 'profile_id',
        entity_b_id: 'interest_id',
        min: 2,
        max: 5,
        transaction,
      });

      // Wenn keine Daten generiert wurden, überspringe den Insert
      if (data.length === 0) {
        console.log(
          '⏭️ Skipping profiles_interests seeder - no data to insert'
        );
        return;
      }

      await queryInterface.bulkInsert(
        { tableName: 'profiles_interests', schema: 'profile' },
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
        { tableName: 'profiles_interests', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
