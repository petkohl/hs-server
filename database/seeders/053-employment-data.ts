import { faker } from '@faker-js/faker/locale/de';

import type { Seed } from '../seed.ts';

import { User } from 'database/models';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Get all users from database
      const users = await User.findAll({ transaction });

      if (users.length === 0) {
        console.log('No users found. Please run user seeder first.');
        return;
      }

      console.log(`Creating employment data for ${users.length} users...`);

      const employmentDataArray = [];

      for (const user of users) {
        // Calculate start date (between 6 months and 10 years ago)
        const startDate = faker.date.past({ years: 10 });

        // Probation end date (3-6 months after start)
        const probationEndDate = new Date(startDate);
        probationEndDate.setMonth(
          probationEndDate.getMonth() + faker.number.int({ min: 3, max: 6 })
        );

        // Calculate if still in probation
        const isInProbation = probationEndDate > new Date();

        // Get a random supervisor (another user from same area)
        const potentialSupervisors = users.filter(
          (u) => u.area === user.area && u.user_id !== user.user_id
        );
        const supervisor =
          potentialSupervisors.length > 0
            ? faker.helpers.arrayElement(potentialSupervisors)
            : null;

        const employmentData = {
          user_id: user.user_id,
          employee_number: `EMP${String(user.user_id).padStart(6, '0')}`,
          start_date: startDate.toISOString().split('T')[0],
          end_date: null, // Active employees
          probation_end_date: probationEndDate.toISOString().split('T')[0],

          employment_type: faker.helpers.weightedArrayElement([
            { value: 'full_time', weight: 65 },
            { value: 'part_time', weight: 15 },
            { value: 'working_student', weight: 5 },
            { value: 'intern', weight: 3 },
            { value: 'apprentice', weight: 5 },
            { value: 'freelancer', weight: 1 },
            { value: 'mini_job', weight: 3 },
            { value: 'midi_job', weight: 3 },
          ]),

          department: user.area,
          cost_center: `CC-${user.area}-${faker.number.int({ min: 100, max: 999 })}`,
          supervisor_user_id: supervisor?.user_id || null,
          position_title: faker.person.jobTitle(),

          work_location: faker.helpers.arrayElement([
            'München',
            'Berlin',
            'Hamburg',
            'Frankfurt',
            'Köln',
            'Stuttgart',
          ]),
          remote_work_percentage: faker.helpers.weightedArrayElement([
            { value: 0, weight: 20 },
            { value: 40, weight: 10 },
            { value: 60, weight: 30 },
            { value: 80, weight: 20 },
            { value: 100, weight: 20 },
          ]),
          work_location_type: faker.helpers.weightedArrayElement([
            { value: 'office', weight: 20 },
            { value: 'remote', weight: 20 },
            { value: 'hybrid', weight: 60 },
          ]),

          contract_status: isInProbation 
            ? 'probation' 
            : faker.helpers.weightedArrayElement([
                { value: 'active', weight: 75 },
                { value: 'parental_leave', weight: 3 },
                { value: 'maternity_leave', weight: 1 },
                { value: 'sabbatical', weight: 1 },
                { value: 'long_term_sick', weight: 1 },
                { value: 'onboarding', weight: 2 },
                { value: 'notice_period', weight: 2 },
                { value: 'offboarding', weight: 1 },
                { value: 'pre_retirement_active', weight: 1 },
              ]),
          contract_type: faker.helpers.weightedArrayElement([
            { value: 'permanent', weight: 80 },
            { value: 'fixed_term', weight: 15 },
            { value: 'freelance_contract', weight: 5 },
          ]),

          created_at: new Date(),
          updated_at: new Date(),
        };

        employmentDataArray.push(employmentData);
      }

      // Bulk insert employment data
      await queryInterface.bulkInsert(
        { tableName: 'employment_data' },
        employmentDataArray,
        { transaction }
      );

      console.log(
        `✓ Created ${employmentDataArray.length} employment data entries`
      );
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
      await queryInterface.bulkDelete({ tableName: 'employment_data' }, null, {
        transaction,
      });
    });
    console.log('Deleted all employment data');
  } catch (error) {
    console.error(error);
    throw error;
  }
};
