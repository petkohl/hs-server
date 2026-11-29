import { faker } from '@faker-js/faker';

import type { Seed } from '../../../seed.ts';

import { Avatar } from '../../../models/avatar.ts';
import { Company } from '../../../models/company.ts';
import { Permission } from '../../../models/permission.ts';
import { Preferences } from '../../../models/preferences.ts';
import { Profile } from '../../../models/profile/profile.ts';
import { User } from '../../../models/user.ts';
import { UserPermission } from '../../../models/user_permission.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Permissions laden
      const permissions = await Permission.findAll({ transaction });
      const permMap = Object.fromEntries(
        permissions.map((p) => [p.name, p.permission_id])
      );

      // Companies laden
      const companies = await Company.findAll({ transaction });
      const companyIds = companies.map((c) => c.company_id);
      console.log('Available companies:', companyIds);

      // 10 User mit Faker-Namen erstellen
      const fakerUsers = [];
      const userPermissions = [];

      for (let i = 0; i < 10; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const email = faker.internet.email({ firstName, lastName });
        const gender = faker.helpers.arrayElement(['male', 'female']) as
          | 'female'
          | 'male';
        const companyId = faker.helpers.arrayElement(companyIds);

        // User-Typ basierend auf Index bestimmen
        let userModules, userPerms;

        if (i % 3 === 0) {
          // HR User (0, 3, 6, 9)
          userModules = [
            'dashboard',
            'profile',
            'profiles',
            'goal-agreement-configurator',
          ];
          userPerms = [
            'profile:read',
            'profile:write',
            'goal-agreement:read',
            'goal-agreement:create',
            'goal-agreement:write',
          ];
        } else if (i % 3 === 1) {
          // Employee User (1, 4, 7)
          userModules = ['dashboard', 'profile'];
          userPerms = ['profile:read'];
        } else {
          // Admin User (2, 5, 8)
          userModules = [
            'dashboard',
            'profile',
            'profiles',
            'goal-agreement-configurator',
          ];
          userPerms = [
            'profile:read',
            'profile:write',
            'admin:all',
            'goal-agreement:read',
            'goal-agreement:create',
            'goal-agreement:write',
          ];
        }

        const userId = 200 + i; // Start bei 200 um Konflikte zu vermeiden

        fakerUsers.push({
          user_id: userId,
          email,
          password:
            '$2b$10$ICFebTxH/Ng3weK.iKBDGeZRzOrP3nnzPk9C7Nzx/LA/1PIWp6fzq', // password: 123456
          first_name: firstName,
          last_name: lastName,
          gender,
          modules: userModules,
          company_id: companyId,
          last_login: null,
          last_logout: null,
          created_at: new Date(),
          updated_at: new Date(),
        });

        // Permissions für diesen User
        userPerms.forEach((permName) => {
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

      // User einfügen
      await queryInterface.bulkInsert({ tableName: 'users' }, fakerUsers, {
        transaction,
      });

      // Preferences für User erstellen
      const preferences = fakerUsers.map((user) => ({
        user_id: user.user_id,
        language: 'de',
        theme: 'light',
        left_drawer: 'open',
        show_help: true,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      await queryInterface.bulkInsert(
        { tableName: 'preferences' },
        preferences,
        { transaction }
      );

      // Avatare für User erstellen
      const avatars = fakerUsers.map((user) => ({
        user_id: user.user_id,
        type: 'initials',
        initials: `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`,
        filename: null,
        user_color: faker.color.rgb(),
        created_at: new Date(),
        updated_at: new Date(),
      }));

      await queryInterface.bulkInsert({ tableName: 'avatars' }, avatars, {
        transaction,
      });

      // Profile für User erstellen
      const profiles = fakerUsers.map((user) => ({
        profile_id: user.user_id,
        user_id: user.user_id,
        has_profile_pdf: false,
        pdf_filename: null,
        pdf_position_preference: 'top',
        tsvector: null,
        tsquery: null,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      await queryInterface.bulkInsert(
        { tableName: 'profiles', schema: 'profile' },
        profiles,
        { transaction }
      );

      // UserPermissions erstellen
      if (userPermissions.length > 0) {
        await UserPermission.bulkCreate(userPermissions, { transaction });
      }

      console.log('✅ Faker users created:');
      fakerUsers.forEach((user, index) => {
        const userType =
          index % 3 === 0 ? 'HR' : index % 3 === 1 ? 'Employee' : 'Admin';
        console.log(
          `👤 ${userType} User ${user.user_id}: ${user.first_name} ${user.last_name} (${user.email})`
        );
      });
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
      // User IDs von 200-209 löschen
      const userIds = Array.from({ length: 10 }, (_, i) => 200 + i);

      // User und alle abhängigen Daten löschen
      await queryInterface.bulkDelete(
        { tableName: 'users' },
        { user_id: userIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'preferences' },
        { user_id: userIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'avatars' },
        { user_id: userIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'profiles', schema: 'profile' },
        { profile_id: userIds },
        { transaction }
      );
      await UserPermission.destroy({
        where: { user_id: userIds },
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
