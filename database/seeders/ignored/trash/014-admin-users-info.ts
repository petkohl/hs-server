import type { Seed } from '../../../seed.ts';

import { Permission } from '../../../models/permission.ts';
import { User } from '../../../models/user.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Alle User mit Admin-Permissions finden
      const adminUsers = await User.findAll({
        include: [
          {
            model: Permission,
            where: { name: 'admin:all' },
            through: { attributes: [] },
            attributes: ['name'],
          },
        ],
        attributes: ['user_id', 'email', 'first_name', 'last_name'],
        transaction,
      });

      console.log('\n🔐 ADMIN USERS:');
      console.log('================');
      adminUsers.forEach((user) => {
        console.log(
          `👤 User ${user.user_id}: ${user.first_name} ${user.last_name} (${user.email}) - admin`
        );
      });
      console.log(`\n✅ Total Admin Users: ${adminUsers.length}`);

      // Alle User mit HR-Permissions finden
      const hrUsers = await User.findAll({
        include: [
          {
            model: Permission,
            where: { name: 'goal-agreement:read' },
            through: { attributes: [] },
            attributes: ['name'],
          },
        ],
        attributes: ['user_id', 'email', 'first_name', 'last_name'],
        transaction,
      });

      console.log('\n👥 HR USERS:');
      console.log('============');
      hrUsers.forEach((user) => {
        console.log(
          `👤 User ${user.user_id}: ${user.first_name} ${user.last_name} (${user.email}) - hr`
        );
      });
      console.log(`\n✅ Total HR Users: ${hrUsers.length}`);

      // Alle User mit Employee-Permissions finden
      const employeeUsers = await User.findAll({
        include: [
          {
            model: Permission,
            where: { name: 'profile:read' },
            through: { attributes: [] },
            attributes: ['name'],
          },
        ],
        attributes: ['user_id', 'email', 'first_name', 'last_name'],
        transaction,
      });

      console.log('\n👤 EMPLOYEE USERS:');
      console.log('==================');
      employeeUsers.forEach((user) => {
        console.log(
          `👤 User ${user.user_id}: ${user.first_name} ${user.last_name} (${user.email}) - employee`
        );
      });
      console.log(`\n✅ Total Employee Users: ${employeeUsers.length}`);
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize },
}) => {
  // This seeder only shows information, no data to remove
};
