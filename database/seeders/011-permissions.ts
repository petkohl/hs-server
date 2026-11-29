import type { Seed } from 'database/seed';

import { Permission } from 'database/models/permission';
import permissionsData from 'database/seeders/data/raw/permissions.json';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const permissions = await Permission.bulkCreate(permissionsData, {
        transaction,
      });

      // console.log(`✅ ${permissions.length} Permissions erstellt`);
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
      await Permission.destroy({ where: {}, transaction });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
