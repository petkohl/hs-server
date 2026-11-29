import { faker } from '@faker-js/faker/locale/de';

import type { Seed } from '../seed.ts';

import { Trainer } from 'database/models';
import { User } from 'database/models';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Hole einige Users für interne Trainer
      const users = await User.findAll({ 
        limit: 5,
        transaction 
      });

      console.log('Creating trainers...');

      const trainers = [];

      // 5 Interne Trainer (mit user_id)
      for (let i = 0; i < Math.min(5, users.length); i++) {
        const user = users[i];
        trainers.push({
          user_id: user.user_id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          phone: faker.phone.number(),
          company: null,
          bio: faker.lorem.paragraph(),
          expertise: JSON.stringify([
            faker.helpers.arrayElement(['Leadership', 'Technical', 'Soft Skills', 'Management']),
            faker.helpers.arrayElement(['Agile', 'Coaching', 'Communication', 'Strategy']),
          ]),
          hourly_rate: faker.number.float({ min: 80, max: 200, fractionDigits: 2 }),
          is_external: false,
          is_active: true,
        });
      }

      // 10 Externe Trainer (ohne user_id)
      const externalTrainerCompanies = [
        'Academy Training GmbH',
        'Professional Development AG',
        'Leadership Excellence',
        'Tech Training Solutions',
        'Business Coaching Partners',
        'Agile Experts',
        'Communication Skills Institute',
        'Management Academy',
        'Innovation Training',
        'Digital Learning Hub',
      ];

      for (let i = 0; i < 10; i++) {
        trainers.push({
          user_id: null,
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          email: faker.internet.email(),
          phone: faker.phone.number(),
          company: externalTrainerCompanies[i],
          bio: faker.lorem.paragraphs(2),
          expertise: JSON.stringify([
            faker.helpers.arrayElement(['Leadership', 'Technical', 'Soft Skills', 'Management', 'Sales', 'Marketing']),
            faker.helpers.arrayElement(['Agile', 'Scrum', 'Coaching', 'Facilitation', 'Design Thinking']),
            faker.helpers.arrayElement(['Compliance', 'HR', 'Finance', 'IT', 'Product']),
          ]),
          hourly_rate: faker.number.float({ min: 100, max: 300, fractionDigits: 2 }),
          is_external: true,
          is_active: faker.datatype.boolean(0.9), // 90% aktiv
        });
      }

      await Trainer.bulkCreate(trainers, { transaction });
      console.log(`✓ Created ${trainers.length} trainers (${5} internal, ${10} external)`);
    });
  } catch (error) {
    console.error('Error seeding trainers:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface } }) => {
  await queryInterface.bulkDelete('trainers', {});
};

