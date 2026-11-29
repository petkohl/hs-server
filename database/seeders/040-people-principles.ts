import type { Seed } from '../seed.ts';

const peoplePrinciplesData = [
  {
    principle_key: 'purpose_driven',
    principle_name: 'Purpose-Driven',
    level: 'STAFF',
    description: 'Is purpose-driven.',
    sort_order: 1,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'learning',
    principle_name: 'Learning',
    level: 'STAFF',
    description: 'Seeks feedback, offers feedback and learns from successes as well as mistakes and failures.',
    sort_order: 2,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'pioneering_spirit',
    principle_name: 'Pioneering Spirit',
    level: 'STAFF',
    description: 'Actively seeks innovative and future-oriented solutions and, after consideration, shows the courage to take risks.',
    sort_order: 3,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'agility',
    principle_name: 'Agility',
    level: 'STAFF',
    description: 'Supports a culture of change and adapts quickly to change.',
    sort_order: 4,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'co_creation',
    principle_name: 'Co-Creation',
    level: 'STAFF',
    description: 'Supports an environment ensuring creative and respectful cooperation in which everyone feels encouraged to contribute.',
    sort_order: 5,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'customer_orientation',
    principle_name: 'Customer Orientation',
    level: 'STAFF',
    description: 'Puts the customer first.',
    sort_order: 6,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'driven_to_win',
    principle_name: 'Driven to Win',
    level: 'STAFF',
    description: 'Is determined to deliver the best results and to make tough decisions.',
    sort_order: 7,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    principle_key: 'empowerment',
    principle_name: 'Empowerment',
    level: 'STAFF',
    description: 'Supports people to be successful and to achieve the best results.',
    sort_order: 8,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert(
        { tableName: 'people_principles' },
        peoplePrinciplesData,
        { transaction }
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
      await queryInterface.bulkDelete(
        { tableName: 'people_principles' },
        {},
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
