import type { Seed } from 'database/seed';

import { Language } from 'database/models/profile/language';
import { Profile } from 'database/models/profile/profile';
import generateJunctionArray from 'database/seeders/data/generateJunctionArray';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const data = await generateJunctionArray({
        entity_a: Profile,
        entity_b: Language,
        entity_a_id: 'profile_id',
        entity_b_id: 'language_id',
        min: 2,
        max: 4,
        transaction,
      });

      // Wenn keine Daten generiert wurden, überspringe den Insert
      if (data.length === 0) {
        console.log(
          '⏭️ Skipping profiles_languages seeder - no data to insert'
        );
        return;
      }

      // Füge proficiency für alle Einträge hinzu
      const dataWithProficiency = data.map((item) => ({
        ...item,
        proficiency: Math.floor(Math.random() * 5) + 1, // 1-5
      }));

      await queryInterface.bulkInsert(
        { tableName: 'profiles_languages', schema: 'profile' },
        dataWithProficiency,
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
        { tableName: 'profiles_languages', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
