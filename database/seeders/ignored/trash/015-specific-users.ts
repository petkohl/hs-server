import type { Seed } from 'database/seed.ts';

import { faker } from '@faker-js/faker';
import { Avatar } from 'database/models/avatar.ts';
import { Company } from 'database/models/company.ts';
import { Permission } from 'database/models/permission.ts';
import { Preferences } from 'database/models/preferences.ts';
import { Profile } from 'database/models/profile/profile.ts';
import { User } from 'database/models/user.ts';
import { UserPermission } from 'database/models/user_permission.ts';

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

      // Spezifische User erstellen
      const specificUsers = [
        // HR User
        {
          user_id: 100,
          email: 'hr.user@company.com',
          password:
            '$2b$10$ICFebTxH/Ng3weK.iKBDGeZRzOrP3nnzPk9C7Nzx/LA/1PIWp6fzq', // password: 123456
          first_name: 'HR',
          last_name: 'Manager',
          gender: 'female',
          modules: [
            'dashboard',
            'profile',
            'profiles',
            'goal-agreement-configurator',
          ],
          company_id: companyIds[0] || 1,
          last_login: null,
          last_logout: null,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Employee User
        {
          user_id: 101,
          email: 'employee.user@company.com',
          password:
            '$2b$10$ICFebTxH/Ng3weK.iKBDGeZRzOrP3nnzPk9C7Nzx/LA/1PIWp6fzq', // password: 123456
          first_name: 'Employee',
          last_name: 'Worker',
          gender: 'male',
          modules: ['dashboard', 'profile'],
          company_id: companyIds[0] || 1,
          last_login: null,
          last_logout: null,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Admin User
        {
          user_id: 102,
          email: 'admin.user@company.com',
          password:
            '$2b$10$ICFebTxH/Ng3weK.iKBDGeZRzOrP3nnzPk9C7Nzx/LA/1PIWp6fzq', // password: 123456
          first_name: 'Admin',
          last_name: 'User',
          gender: 'male',
          modules: [
            'dashboard',
            'profile',
            'profiles',
            'goal-agreement-configurator',
          ],
          company_id: companyIds[0] || 1,
          last_login: null,
          last_logout: null,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      // User einfügen
      await queryInterface.bulkInsert({ tableName: 'users' }, specificUsers, {
        transaction,
      });

      // Preferences für User erstellen
      const preferences = specificUsers.map((user) => ({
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
      const avatars = specificUsers.map((user) => ({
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
      const profiles = specificUsers.map((user) => ({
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
      const userPermissions = [];

      // HR User Permissions
      if (permMap['profile:read']) {
        userPermissions.push({
          user_id: 100,
          permission_id: permMap['profile:read'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['profile:write']) {
        userPermissions.push({
          user_id: 100,
          permission_id: permMap['profile:write'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['goal-agreement:read']) {
        userPermissions.push({
          user_id: 100,
          permission_id: permMap['goal-agreement:read'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['goal-agreement:create']) {
        userPermissions.push({
          user_id: 100,
          permission_id: permMap['goal-agreement:create'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['goal-agreement:write']) {
        userPermissions.push({
          user_id: 100,
          permission_id: permMap['goal-agreement:write'],
          context_type: null,
          context_id: null,
        });
      }

      // Employee User Permissions (nur basis)
      if (permMap['profile:read']) {
        userPermissions.push({
          user_id: 101,
          permission_id: permMap['profile:read'],
          context_type: null,
          context_id: null,
        });
      }

      // Admin User Permissions (alle)
      if (permMap['profile:read']) {
        userPermissions.push({
          user_id: 102,
          permission_id: permMap['profile:read'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['profile:write']) {
        userPermissions.push({
          user_id: 102,
          permission_id: permMap['profile:write'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['admin:all']) {
        userPermissions.push({
          user_id: 102,
          permission_id: permMap['admin:all'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['goal-agreement:read']) {
        userPermissions.push({
          user_id: 102,
          permission_id: permMap['goal-agreement:read'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['goal-agreement:create']) {
        userPermissions.push({
          user_id: 102,
          permission_id: permMap['goal-agreement:create'],
          context_type: null,
          context_id: null,
        });
      }
      if (permMap['goal-agreement:write']) {
        userPermissions.push({
          user_id: 102,
          permission_id: permMap['goal-agreement:write'],
          context_type: null,
          context_id: null,
        });
      }

      if (userPermissions.length > 0) {
        await UserPermission.bulkCreate(userPermissions, { transaction });
      }

      console.log('✅ Specific users created:');
      console.log('👤 HR User: hr.user@company.com (password: 123456)');
      console.log(
        '👤 Employee User: employee.user@company.com (password: 123456)'
      );
      console.log('👤 Admin User: admin.user@company.com (password: 123456)');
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
      // User und alle abhängigen Daten löschen
      await queryInterface.bulkDelete(
        { tableName: 'users' },
        { user_id: [100, 101, 102] },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'preferences' },
        { user_id: [100, 101, 102] },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'avatars' },
        { user_id: [100, 101, 102] },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'profiles', schema: 'profile' },
        { profile_id: [100, 101, 102] },
        { transaction }
      );
      await UserPermission.destroy({
        where: { user_id: [100, 101, 102] },
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
