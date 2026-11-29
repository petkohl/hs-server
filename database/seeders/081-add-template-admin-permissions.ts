import type { Seed } from 'database/seed';

import { Permission } from 'database/models/permission';

export const up: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Prüfe ob Permission bereits existiert
      const existingPermission = await Permission.findOne({
        where: { name: 'template-admin:all' },
        transaction,
      });

      if (!existingPermission) {
        // Template-Admin Permissions erstellen
        await Permission.bulkCreate(
          [
            {
              name: 'template-admin:all',
              description: 'Vollzugriff auf Template-Administration',
            },
            {
              name: 'template-admin:goal-agreement',
              description: 'Zugriff auf Zielvereinbarungs-Templates',
            },
          ],
          { transaction }
        );
      }
    });
  } catch (error) {
    console.error('Error creating template-admin permissions:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await Permission.destroy({
        where: {
          name: ['template-admin:all', 'template-admin:goal-agreement'],
        },
        transaction,
      });
    });
  } catch (error) {
    console.error('Error removing template-admin permissions:', error);
    throw error;
  }
};

