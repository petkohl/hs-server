import type { Seed } from 'database/seed';

import { Profile } from 'database/models/profile/profile';
import { Skill } from 'database/models/profile/skill';
import generateJunctionArray from 'database/seeders/data/generateJunctionArray';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const data = await generateJunctionArray({
        entity_a: Profile,
        entity_b: Skill,
        entity_a_id: 'profile_id',
        entity_b_id: 'skill_id',
        min: 3,
        max: 6,
        transaction,
      });

      // Wenn keine Daten generiert wurden, überspringe den Insert
      if (data.length === 0) {
        console.log('⏭️ Skipping profiles_skills seeder - no data to insert');
        return;
      }

      await queryInterface.bulkInsert(
        { tableName: 'profiles_skills', schema: 'profile' },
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
        { tableName: 'profiles_skills', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
