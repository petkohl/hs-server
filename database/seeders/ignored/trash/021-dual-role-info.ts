import type { Seed } from '../../../seed.ts';

import { Permission } from '../../../models/permission.ts';
import { User } from '../../../models/user.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Alle User mit Permissions laden
      const users = await User.scope('getMe').findAll({
        include: [
          {
            model: Permission,
            through: { attributes: [] },
            attributes: ['permission_id', 'name', 'description'],
          },
        ],
        transaction,
      });

      console.log('\n🔐 DUAL-ROLE USER ANALYSIS:');
      console.log('=====================================');

      users.forEach((user) => {
        const permissions = user.permissions || [];

        // Prüfe ob User Dual-Role ist
        const hasEmployeePerms = permissions.some(
          (p) => p.name === 'profile:read'
        );
        const hasHrPerms = permissions.some(
          (p) =>
            p.name === 'profile:write' ||
            p.name === 'goal-agreement:read' ||
            p.name === 'goal-agreement:create' ||
            p.name === 'goal-agreement:write' ||
            p.name === 'admin:all'
        );

        const isDualRole = hasEmployeePerms && hasHrPerms;
        const userType = isDualRole
          ? 'DUAL-ROLE'
          : hasHrPerms
            ? 'HR'
            : 'EMPLOYEE';

        console.log(
          `\n👤 User ${user.user_id}: ${user.first_name} ${user.last_name} (${user.email})`
        );
        console.log(`   Type: ${userType}`);
        console.log(
          `   Permissions: ${permissions.map((p) => p.name).join(', ')}`
        );

        if (isDualRole) {
          console.log(`   ✅ CAN LOGIN AS: Employee AND HR`);
          console.log(`   📋 Employee Login: Sees only own data`);
          console.log(
            `   📋 HR Login: Sees all profiles + Goal Agreement Configurator`
          );
        } else if (hasHrPerms) {
          console.log(`   ✅ CAN LOGIN AS: HR only`);
        } else {
          console.log(`   ✅ CAN LOGIN AS: Employee only`);
        }
      });

      // Dual-Role User speziell hervorheben
      const dualRoleUsers = users.filter((user) => {
        const permissions = user.permissions || [];
        const hasEmployeePerms = permissions.some(
          (p) => p.name === 'profile:read'
        );
        const hasHrPerms = permissions.some(
          (p) =>
            p.name === 'profile:write' ||
            p.name === 'goal-agreement:read' ||
            p.name === 'goal-agreement:create' ||
            p.name === 'goal-agreement:write' ||
            p.name === 'admin:all'
        );
        return hasEmployeePerms && hasHrPerms;
      });

      console.log('\n🎯 DUAL-ROLE USERS SUMMARY:');
      console.log('=====================================');
      if (dualRoleUsers.length > 0) {
        dualRoleUsers.forEach((user) => {
          console.log(
            `   👤 User ${user.user_id}: ${user.first_name} ${user.last_name} (${user.email})`
          );
        });
        console.log(`\n   📊 Total Dual-Role Users: ${dualRoleUsers.length}`);
      } else {
        console.log('   ❌ No dual-role users found');
      }

      console.log('\n🔑 LOGIN INSTRUCTIONS:');
      console.log('=====================================');
      console.log('1. Use any dual-role user (e.g., User 300)');
      console.log('2. Login with email and password: 123456');
      console.log('3. Choose "Employee" or "HR" in login form');
      console.log('4. Different permissions and modules will be available');
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize },
}) => {
  // Info-Seeder hat keine Down-Migration
};
