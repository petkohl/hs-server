import type { Migration } from '../types';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        'preferences',
        'matching_weights',
        {
          type: DataType.JSONB,
          allowNull: true,
          comment: 'User-defined weights for job matching algorithm',
        },
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.removeColumn('preferences', 'matching_weights', {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
