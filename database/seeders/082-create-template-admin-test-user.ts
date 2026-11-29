import type { Seed } from 'database/seed';

import { Permission } from 'database/models/permission';
import { User } from 'database/models/user';
import { UserPermission } from 'database/models/user_permission';
import { Company } from 'database/models/company';
import { Preferences } from 'database/models/preferences';
import { Avatar } from 'database/models/avatar';
import { Profile } from 'database/models/profile/profile';

export const up: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Hole erste Company (oder erstelle default)
      const company = await Company.findOne({ transaction });
      if (!company) {
        throw new Error('No company found. Please run company seeder first.');
      }

      // Prüfe ob Template-Admin User bereits existiert
      const existingUser = await User.findOne({
        where: { email: 'template-admin@company.com' },
        transaction,
      });

      if (existingUser) {
        console.log('Template-Admin Test-User bereits vorhanden.');
        return;
      }

      // Permissions laden
      const templateAdminAllPerm = await Permission.findOne({
        where: { name: 'template-admin:all' },
        transaction,
      });
      const templateAdminGoalPerm = await Permission.findOne({
        where: { name: 'template-admin:goal-agreement' },
        transaction,
      });
      const goalAgreementReadPerm = await Permission.findOne({
        where: { name: 'goal-agreement:read' },
        transaction,
      });
      const goalAgreementCreatePerm = await Permission.findOne({
        where: { name: 'goal-agreement:create' },
        transaction,
      });
      const goalAgreementWritePerm = await Permission.findOne({
        where: { name: 'goal-agreement:write' },
        transaction,
      });

      if (!templateAdminAllPerm) {
        throw new Error('Template-Admin permissions not found. Please run seeder 081 first.');
      }

      // Template-Admin Test-User erstellen
      // Password: 123456 (gehasht mit bcrypt)
      const templateAdminUser = await User.create(
        {
          email: 'template-admin@company.com',
          password: '$2b$10$ICFebTxH/Ng3weK.iKBDGeZRzOrP3nnzPk9C7Nzx/LA/1PIWp6fzq', // password: 123456
          first_name: 'Template',
          last_name: 'Admin',
          gender: 'male',
          kind: 'hr', // Template-Admin ist ein HR-Typ User
          level: 5, // Hohe Hierarchie-Ebene
          company_id: company.company_id,
          area: 'Template Administration', // Required field
          structure_code: 'A00000000000000', // Required field
          modules: ['dashboard', 'template-admin', 'people-development'],
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      // Permissions zuweisen
      const userPermissions = [];

      // Template-Admin Permissions
      if (templateAdminAllPerm) {
        userPermissions.push({
          user_id: templateAdminUser.user_id,
          permission_id: templateAdminAllPerm.permission_id,
        });
      }

      if (templateAdminGoalPerm) {
        userPermissions.push({
          user_id: templateAdminUser.user_id,
          permission_id: templateAdminGoalPerm.permission_id,
        });
      }

      // Goal-Agreement Permissions für Template-Verwaltung
      if (goalAgreementReadPerm) {
        userPermissions.push({
          user_id: templateAdminUser.user_id,
          permission_id: goalAgreementReadPerm.permission_id,
        });
      }

      if (goalAgreementCreatePerm) {
        userPermissions.push({
          user_id: templateAdminUser.user_id,
          permission_id: goalAgreementCreatePerm.permission_id,
        });
      }

      if (goalAgreementWritePerm) {
        userPermissions.push({
          user_id: templateAdminUser.user_id,
          permission_id: goalAgreementWritePerm.permission_id,
        });
      }

      if (userPermissions.length > 0) {
        await UserPermission.bulkCreate(userPermissions, { transaction });
      }

      // Preferences erstellen
      await Preferences.create(
        {
          user_id: templateAdminUser.user_id,
          language: 'de',
          theme: 'light',
          left_drawer: 'open',
          show_help: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      // Avatar erstellen
      await Avatar.create(
        {
          user_id: templateAdminUser.user_id,
          type: 'initials',
          initials: 'TA',
          filename: null,
          user_color: '#1976d2',
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      // Profile erstellen
      await Profile.create(
        {
          profile_id: templateAdminUser.user_id,
          user_id: templateAdminUser.user_id,
          has_profile_pdf: false,
          pdf_filename: null,
          pdf_position_preference: 'top',
          tsvector: null,
          tsquery: null,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      console.log('✅ Template-Admin Test-User erstellt:');
      console.log('   Email: template-admin@company.com');
      console.log('   Password: 123456');
      console.log('   Permissions:', userPermissions.length);
    });
  } catch (error) {
    console.error('Error creating template-admin test user:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Finde Template-Admin User
      const templateAdminUser = await User.findOne({
        where: { email: 'template-admin@company.com' },
        transaction,
      });

      if (templateAdminUser) {
        // Lösche UserPermissions
        await UserPermission.destroy({
          where: { user_id: templateAdminUser.user_id },
          transaction,
        });

        // Lösche User
        await User.destroy({
          where: { user_id: templateAdminUser.user_id },
          transaction,
        });

        console.log('✅ Template-Admin Test-User entfernt');
      }
    });
  } catch (error) {
    console.error('Error removing template-admin test user:', error);
    throw error;
  }
};

