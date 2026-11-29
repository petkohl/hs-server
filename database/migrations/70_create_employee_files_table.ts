import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum for file categories (using HR process categories)
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_employee_files_category" AS ENUM (
        'personal_data',
        'family_life',
        'employment',
        'time_absence',
        'compensation',
        'development',
        'it_equipment'
      )
    `,
      { transaction }
    );

    // Create employee_files table
    await queryInterface.createTable(
      'employee_files',
      {
        file_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
          comment: 'Employee this file belongs to',
        },
        category: {
          type: DataType.ENUM(
            'personal_data',
            'family_life',
            'employment',
            'time_absence',
            'compensation',
            'development',
            'it_equipment'
          ),
          allowNull: false,
          comment: 'Category of the document',
        },
        document_type: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Specific document type (e.g. employment_contract, warning, medical_certificate)',
        },
        title: {
          type: DataType.STRING,
          allowNull: false,
          comment: 'Title/name of the document',
        },
        file_path: {
          type: DataType.STRING,
          allowNull: false,
          comment: 'Path to the uploaded file',
        },
        file_size: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'File size in bytes',
        },
        mime_type: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'MIME type of the file',
        },
        uploaded_by_user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'User who uploaded the file',
        },
        tags: {
          type: DataType.ARRAY(DataType.STRING),
          allowNull: true,
          defaultValue: [],
          comment: 'Tags for better organization and search',
        },
        related_process_id: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'Optional: Link to related HR process (foreign key added after hr_processes table is created)',
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Additional description or notes',
        },
        created_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
        },
        updated_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
        },
      },
      { transaction }
    );

    // Create indexes
    await queryInterface.addIndex(
      'employee_files',
      ['user_id'],
      { transaction, name: 'idx_employee_files_user_id' }
    );
    await queryInterface.addIndex(
      'employee_files',
      ['category'],
      { transaction, name: 'idx_employee_files_category' }
    );
    await queryInterface.addIndex(
      'employee_files',
      ['uploaded_by_user_id'],
      { transaction, name: 'idx_employee_files_uploaded_by' }
    );
    await queryInterface.addIndex(
      'employee_files',
      ['related_process_id'],
      { transaction, name: 'idx_employee_files_process_id' }
    );
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('employee_files', { transaction });
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "public"."enum_employee_files_category"',
      { transaction }
    );
  });
};

