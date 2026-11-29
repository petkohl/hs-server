import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      'employment_data',
      'disability_status',
      {
        type: DataType.BOOLEAN,
        allowNull: true,
        defaultValue: false,
        comment: 'Schwerbehindertenstatus',
      },
      { transaction }
    );

    await queryInterface.addColumn(
      'employment_data',
      'degree_of_disability',
      {
        type: DataType.STRING,
        allowNull: true,
        comment: 'Grad der Behinderung (z.B. 50, 100)',
      },
      { transaction }
    );
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.removeColumn('employment_data', 'disability_status', {
      transaction,
    });
    await queryInterface.removeColumn('employment_data', 'degree_of_disability', {
      transaction,
    });
  });
};

