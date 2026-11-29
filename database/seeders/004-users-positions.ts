import type { Seed } from 'database/seed';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Get all users ordered by user_id
      const [users] = await queryInterface.sequelize.query(
        `SELECT user_id FROM users ORDER BY user_id ASC`,
        { transaction }
      );

      // Get all positions ordered by position_id
      const [positions] = await queryInterface.sequelize.query(
        `SELECT position_id FROM positions ORDER BY position_id ASC`,
        { transaction }
      );

      const userPositions = [];
      const userArray = users as Array<{ user_id: number }>;
      const positionArray = positions as Array<{ position_id: number }>;

      // Assign users to positions in ascending order
      // If there are more users than positions, cycle through positions
      // If there are more positions than users, only assign to existing users
      for (let i = 0; i < userArray.length; i++) {
        const user = userArray[i];
        const positionIndex = i % positionArray.length; // Cycle through positions if needed
        const position = positionArray[positionIndex];

        userPositions.push({
          user_id: user.user_id,
          position_id: position.position_id,
          created_at: new Date(),
          updated_at: new Date(),
        });
      }

      await queryInterface.bulkInsert({ tableName: 'users_positions' }, userPositions, {
        transaction,
      });

      console.log(`Assigned ${userPositions.length} users to positions`);
    });
  } catch (error) {
    console.error('Error seeding user positions:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete({ tableName: 'users_positions' }, null, {
        transaction,
      });
    });
  } catch (error) {
    console.error('Error reverting user positions seed:', error);
    throw error;
  }
};

