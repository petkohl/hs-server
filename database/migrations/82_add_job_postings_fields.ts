import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Add new fields to job_postings table
      await queryInterface.addColumn(
        'job_postings',
        'job_id',
        {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Externe Job-ID (z.B. MER0003XJT)',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'employment_type_category',
        {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Stellentyp (z.B. Direkteinstieg gewerblich)',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'department',
        {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Tätigkeitsbereich (z.B. Finanzen/Controlling)',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'city',
        {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Stadt der Stelle',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'location_details',
        {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Detaillierte Ortsangabe mit Gesellschaft',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'external_link',
        {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Externer Link zur Stellenausschreibung',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'organization_logo',
        {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Logo der Organisation',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'organization_code',
        {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Organisationscode',
        },
        { transaction }
      );

      await queryInterface.addColumn(
        'job_postings',
        'benefits',
        {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Benefits der Stelle',
        },
        { transaction }
      );

      // Add index on job_id for faster lookups
      await queryInterface.addIndex('job_postings', ['job_id'], {
        transaction,
      });

      // Add index on department for filtering
      await queryInterface.addIndex('job_postings', ['department'], {
        transaction,
      });

      // Add index on city for filtering
      await queryInterface.addIndex('job_postings', ['city'], {
        transaction,
      });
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
      // Remove indexes first
      await queryInterface.removeIndex('job_postings', ['job_id'], {
        transaction,
      });
      await queryInterface.removeIndex('job_postings', ['department'], {
        transaction,
      });
      await queryInterface.removeIndex('job_postings', ['city'], {
        transaction,
      });

      // Remove columns
      await queryInterface.removeColumn('job_postings', 'job_id', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'employment_type_category', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'department', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'city', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'location_details', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'external_link', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'organization_logo', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'organization_code', {
        transaction,
      });
      await queryInterface.removeColumn('job_postings', 'benefits', {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
