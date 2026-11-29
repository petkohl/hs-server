import type { Seed } from 'database/seed';

import { AbsenceType } from 'database/models/time_attendance/absence_type';

const absenceTypesData = [
  {
    key: 'vacation',
    name_de: 'Urlaub',
    name_en: 'Vacation',
    requires_manager_approval: true,
    requires_hr_approval: true,
    deducts_from_vacation: true,
    is_active: true,
  },
  {
    key: 'sick',
    name_de: 'Krankheit',
    name_en: 'Sick Leave',
    requires_manager_approval: false,
    requires_hr_approval: true,
    deducts_from_vacation: false,
    is_active: true,
  },
  {
    key: 'wedding',
    name_de: 'Hochzeit',
    name_en: 'Wedding',
    requires_manager_approval: true,
    requires_hr_approval: true,
    deducts_from_vacation: false,
    is_active: true,
  },
  {
    key: 'jubilee',
    name_de: 'Jubiläum',
    name_en: 'Jubilee',
    requires_manager_approval: true,
    requires_hr_approval: true,
    deducts_from_vacation: false,
    is_active: true,
  },
  {
    key: 'death',
    name_de: 'Todesfall',
    name_en: 'Death',
    requires_manager_approval: true,
    requires_hr_approval: true,
    deducts_from_vacation: false,
    is_active: true,
  },
  {
    key: 'moving',
    name_de: 'Umzug',
    name_en: 'Moving',
    requires_manager_approval: true,
    requires_hr_approval: true,
    deducts_from_vacation: false,
    is_active: true,
  },
  {
    key: 'other',
    name_de: 'Sonstiges',
    name_en: 'Other',
    requires_manager_approval: true,
    requires_hr_approval: true,
    deducts_from_vacation: false,
    is_active: true,
  },
];

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const absenceTypes = await AbsenceType.bulkCreate(absenceTypesData, {
        transaction,
        ignoreDuplicates: true,
      });

      console.log(`✅ ${absenceTypes.length} Absence Types erstellt`);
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
      await AbsenceType.destroy({ where: {}, transaction });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

