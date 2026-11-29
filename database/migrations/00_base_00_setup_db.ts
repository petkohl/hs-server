import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(
        /*sql*/ `
      CREATE EXTENSION IF NOT EXISTS pg_trgm;
      SET default_text_search_config = 'pg_catalog.german';
      `,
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
      await queryInterface.sequelize.query(
        /*sql*/ `
      DROP EXTENSION IF EXISTS pg_trgm CASCADE;`,
        { transaction }
      );
      await queryInterface.dropAllTables({ transaction });
      await queryInterface.dropAllEnums({ transaction });
      await queryInterface.dropAllSchemas({ transaction });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
