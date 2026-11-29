import type { Migration } from '../types';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        'job_postings',
        'matching_weights',
        {
          type: DataType.JSONB,
          allowNull: true,
          comment: 'HR-defined weights for profile matching algorithm',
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
      await queryInterface.removeColumn('job_postings', 'matching_weights', {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
