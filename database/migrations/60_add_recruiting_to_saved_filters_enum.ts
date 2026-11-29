import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Add 'recruiting' to the filter_type ENUM
      // Sequelize generates ENUM names as: enum_<table_name>_<column_name>
      await queryInterface.sequelize.query(
        `DO $$ BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumlabel = 'recruiting' 
            AND enumtypid = (
              SELECT oid FROM pg_type WHERE typname = 'enum_saved_filters_filter_type'
            )
          ) THEN
            ALTER TYPE "enum_saved_filters_filter_type" ADD VALUE 'recruiting';
          END IF;
        END $$;`,
        { transaction }
      );
    });
    console.log('Added recruiting to saved_filters filter_type ENUM');
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Note: PostgreSQL doesn't support removing ENUM values directly
      // This would require recreating the ENUM type, which is complex
      // For now, we'll just log a warning
      console.warn(
        'Cannot remove ENUM value directly. Manual intervention required if needed.'
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

