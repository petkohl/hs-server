import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'files',
        {
          file_id: {
            autoIncrement: true,
            primaryKey: true,
            type: DataType.INTEGER,
          },

          filename: {
            type: DataType.STRING,
          },
          parsed_pdf: {
            type: DataType.TEXT,
          },
          parsed_pdf_pages: {
            type: DataType.INTEGER,
          },
          parsed_pdf_info: {
            type: DataType.TEXT,
          },
          created_at: {
            type: DataType.DATE,
            allowNull: false,
          },
          updated_at: {
            type: DataType.DATE,
            allowNull: false,
          },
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
      await queryInterface.dropTable('files', { transaction, cascade: true });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
