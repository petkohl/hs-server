import { faker } from '@faker-js/faker/locale/de';

import type { Seed } from '../seed.ts';

import { Child, EmergencyContact, PersonalData, User } from 'database/models';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Get all users from database
      const users = await User.findAll({ transaction });

      if (users.length === 0) {
        console.log('No users found. Please run user seeder first.');
        return;
      }

      console.log(`Creating personal data for ${users.length} users...`);

      const personalDataArray = [];
      const emergencyContactsArray = [];
      const childrenArray = [];

      for (const user of users) {
        // Create personal data for each user
        const personalData = {
          user_id: user.user_id,
          first_name: user.first_name || faker.person.firstName(),
          last_name: user.last_name || faker.person.lastName(),
          date_of_birth: faker.date
            .birthdate({ min: 25, max: 65, mode: 'age' })
            .toISOString()
            .split('T')[0],
          gender: faker.helpers.arrayElement([
            'male',
            'female',
            'diverse',
            'prefer_not_to_say',
          ]),
          nationality: faker.helpers.arrayElement([
            'deutsch',
            'österreichisch',
            'schweizerisch',
            'andere EU',
            'außerhalb EU',
          ]),

          // Address
          street: faker.location.street(),
          house_number: faker.location.buildingNumber(),
          postal_code: faker.location.zipCode(),
          city: faker.location.city(),
          country: 'Deutschland',

          // Contact
          email: user.email,
          phone: faker.phone.number(),
          mobile: faker.helpers.maybe(() => faker.phone.number(), {
            probability: 0.7,
          }),

          // Tax & Social Security
          tax_id: faker.helpers.maybe(() => faker.string.numeric(11), {
            probability: 0.9,
          }),
          social_security_number: faker.helpers.maybe(
            () => faker.string.numeric(12),
            { probability: 0.9 }
          ),

          // Family
          marital_status: faker.helpers.arrayElement([
            'single',
            'married',
            'divorced',
            'widowed',
            'partnership',
          ]),
          number_of_children: faker.helpers.arrayElement([0, 0, 0, 1, 1, 2, 3]),

          created_at: new Date(),
          updated_at: new Date(),
        };

        personalDataArray.push(personalData);
      }

      // Bulk insert personal data
      await queryInterface.bulkInsert(
        { tableName: 'personal_data' },
        personalDataArray,
        { transaction }
      );

      // Get created personal data to get IDs
      const createdPersonalData = await PersonalData.findAll({ transaction });

      // Create emergency contacts for some users (70% chance)
      for (const pd of createdPersonalData) {
        const hasEmergencyContact = faker.helpers.maybe(() => true, {
          probability: 0.7,
        });

        if (hasEmergencyContact) {
          // Create 1-2 emergency contacts
          const numContacts = faker.helpers.arrayElement([1, 1, 2]);

          for (let i = 0; i < numContacts; i++) {
            emergencyContactsArray.push({
              personal_data_id: pd.personal_data_id,
              name: faker.person.fullName(),
              relationship: faker.helpers.arrayElement([
                'Ehepartner/in',
                'Partner/in',
                'Mutter',
                'Vater',
                'Geschwister',
                'Freund/in',
                'Sonstige',
              ]),
              phone: faker.phone.number(),
              email: faker.helpers.maybe(() => faker.internet.email(), {
                probability: 0.5,
              }),
              created_at: new Date(),
              updated_at: new Date(),
            });
          }
        }
      }

      // Create children for users with number_of_children > 0
      for (const pd of createdPersonalData) {
        if (pd.number_of_children && pd.number_of_children > 0) {
          for (let i = 0; i < pd.number_of_children; i++) {
            const childAge = faker.number.int({ min: 0, max: 25 });
            childrenArray.push({
              personal_data_id: pd.personal_data_id,
              name: faker.person.firstName(),
              date_of_birth: faker.date
                .birthdate({ min: childAge, max: childAge, mode: 'age' })
                .toISOString()
                .split('T')[0],
              eligible_for_benefits: childAge < 18, // Kindergeld bis 18
              created_at: new Date(),
              updated_at: new Date(),
            });
          }
        }
      }

      // Bulk insert emergency contacts
      if (emergencyContactsArray.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'emergency_contacts' },
          emergencyContactsArray,
          { transaction }
        );
      }

      // Bulk insert children
      if (childrenArray.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'children' },
          childrenArray,
          { transaction }
        );
      }

      console.log(
        `✓ Created ${personalDataArray.length} personal data entries`
      );
      console.log(
        `✓ Created ${emergencyContactsArray.length} emergency contacts`
      );
      console.log(`✓ Created ${childrenArray.length} children`);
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
      await queryInterface.bulkDelete({ tableName: 'children' }, null, {
        transaction,
      });
      await queryInterface.bulkDelete(
        { tableName: 'emergency_contacts' },
        null,
        {
          transaction,
        }
      );
      await queryInterface.bulkDelete({ tableName: 'personal_data' }, null, {
        transaction,
      });
    });
    console.log('Deleted all personal data, emergency contacts, and children');
  } catch (error) {
    console.error(error);
    throw error;
  }
};
