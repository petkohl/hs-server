import type { Seed } from 'database/seed';

import { Permission } from 'database/models/permission';
import { User } from 'database/models/user';
import { UserPermission } from 'database/models/user_permission';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Permissions laden
      const users = await User.findAll({ transaction });
      const permissions = await Permission.findAll({ transaction });
      // console.log(
      //   'Available permissions:',
      //   permissions.map((p) => ({ name: p.name, id: p.permission_id }))
      // );

      const permMap = Object.fromEntries(
        permissions.map((p) => [p.name, p.permission_id])
      );
      // console.log('Permission map:', permMap);

      // UserPermissions für alle User erstellen
      const userPermissions = [];

      for (const user of users) {
        if (user.kind === 'employee') {
          userPermissions.push({
            user_id: user.user_id,
            permission_id: permMap['profile:read'],
            context_type: null,
            context_id: null,
          });
        } else if (user.kind === 'hr') {
          // iterate over all permissions in a loop and add them to the userPermissions array
          for (const p of permissions) {
            // ignore admin:all
            if (p.name === 'admin:all') {
              continue;
            }
            userPermissions.push({
              user_id: user.user_id,
              permission_id: p.permission_id,
            });
          }
        }
      }

      if (userPermissions.length > 0) {
        await UserPermission.bulkCreate(userPermissions, { transaction });
        // console.log(`✅ ${userPermissions.length} UserPermissions erstellt`);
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
      await UserPermission.destroy({ where: {}, transaction });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
