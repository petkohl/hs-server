import type { Seed } from '../../../seed.ts';

import { Permission } from '../../../models/permission.ts';
import { UserPermission } from '../../../models/user_permission.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Permissions laden
      const permissions = await Permission.findAll({ transaction });
      const permMap = Object.fromEntries(
        permissions.map((p) => [p.name, p.permission_id])
      );

      console.log('Available permissions:', permMap);

      // Alte Permissions für Faker-User löschen
      const fakerUserIds = Array.from({ length: 10 }, (_, i) => 200 + i);
      await UserPermission.destroy({
        where: { user_id: fakerUserIds },
        transaction,
      });

      // Neue Permissions für Faker-User erstellen
      const userPermissions = [];

      for (let i = 0; i < 10; i++) {
        const userId = 200 + i;

        if (i % 3 === 0) {
          // HR User (0, 3, 6, 9)
          const hrPerms = [
            'profile:read',
            'profile:write',
            'goal-agreement:read',
            'goal-agreement:create',
            'goal-agreement:write',
          ];
          hrPerms.forEach((permName) => {
            if (permMap[permName]) {
              userPermissions.push({
                user_id: userId,
                permission_id: permMap[permName],
                context_type: null,
                context_id: null,
              });
            }
          });
        } else if (i % 3 === 1) {
          // Employee User (1, 4, 7)
          if (permMap['profile:read']) {
            userPermissions.push({
              user_id: userId,
              permission_id: permMap['profile:read'],
              context_type: null,
              context_id: null,
            });
          }
        } else {
          // Admin User (2, 5, 8)
          const adminPerms = [
            'profile:read',
            'profile:write',
            'admin:all',
            'goal-agreement:read',
            'goal-agreement:create',
            'goal-agreement:write',
          ];
          adminPerms.forEach((permName) => {
            if (permMap[permName]) {
              userPermissions.push({
                user_id: userId,
                permission_id: permMap[permName],
                context_type: null,
                context_id: null,
              });
            }
          });
        }
      }

      if (userPermissions.length > 0) {
        await UserPermission.bulkCreate(userPermissions, { transaction });
        console.log(
          `✅ ${userPermissions.length} UserPermissions für Faker-User erstellt`
        );
      }

      console.log('✅ User permissions fixed for faker users');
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
      const fakerUserIds = Array.from({ length: 10 }, (_, i) => 200 + i);
      await UserPermission.destroy({
        where: { user_id: fakerUserIds },
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
