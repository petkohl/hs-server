import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum types
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_contract_data_working_hours_model" AS ENUM (
        'fixed',
        'flextime',
        'trust_based',
        'shift_work',
        'part_time'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_contract_data_compensation_type" AS ENUM (
        'salary',
        'hourly',
        'bonus_based'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_salary_history_change_reason" AS ENUM (
        'annual_increase',
        'promotion',
        'market_adjustment',
        'performance',
        'other'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_contract_document_type" AS ENUM (
        'employment_contract',
        'amendment',
        'collective_agreement',
        'nda',
        'non_compete',
        'benefits_agreement',
        'other'
      )
    `,
      { transaction }
    );

    // Create contract_data table
    await queryInterface.createTable(
      'contract_data',
      {
        contract_id: {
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
          comment: 'User this contract belongs to',
        },
        contract_start_date: {
          type: DataType.DATEONLY,
          allowNull: false,
        },
        contract_end_date: {
          type: DataType.DATEONLY,
          allowNull: true,
          comment: 'Only for fixed-term contracts',
        },
        working_hours_model: {
          type: DataType.ENUM(
            'fixed',
            'flextime',
            'trust_based',
            'shift_work',
            'part_time'
          ),
          allowNull: false,
        },
        weekly_hours: {
          type: DataType.DECIMAL(5, 2),
          allowNull: false,
        },
        daily_hours: {
          type: DataType.DECIMAL(5, 2),
          allowNull: true,
        },
        flexible_hours: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        compensation_type: {
          type: DataType.ENUM('salary', 'hourly', 'bonus_based'),
          allowNull: false,
        },
        annual_salary: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
          comment: 'Jahresgehalt',
        },
        hourly_rate: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
          comment: 'Stundenlohn',
        },
        currency: {
          type: DataType.STRING(3),
          allowNull: false,
          defaultValue: 'EUR',
        },
        bonus_eligible: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        bonus_percentage: {
          type: DataType.DECIMAL(5, 2),
          allowNull: true,
        },
        bonus_target_amount: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        collective_agreement: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Tarifvertrag',
        },
        special_agreements: {
          type: DataType.ARRAY(DataType.STRING),
          allowNull: true,
          comment: 'Zusatzvereinbarungen',
        },
        has_nda: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        has_non_compete: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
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

    // Create salary_history table
    await queryInterface.createTable(
      'salary_history',
      {
        salary_history_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        contract_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'contract_data',
            key: 'contract_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        effective_date: {
          type: DataType.DATEONLY,
          allowNull: false,
          comment: 'Date when the salary change takes effect',
        },
        annual_salary: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        hourly_rate: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        change_reason: {
          type: DataType.ENUM(
            'annual_increase',
            'promotion',
            'market_adjustment',
            'performance',
            'other'
          ),
          allowNull: false,
        },
        notes: {
          type: DataType.TEXT,
          allowNull: true,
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

    // Create contract_documents table
    await queryInterface.createTable(
      'contract_documents',
      {
        document_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        contract_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'contract_data',
            key: 'contract_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        document_type: {
          type: DataType.ENUM(
            'employment_contract',
            'amendment',
            'collective_agreement',
            'nda',
            'non_compete',
            'benefits_agreement',
            'other'
          ),
          allowNull: false,
        },
        document_name: {
          type: DataType.STRING,
          allowNull: false,
        },
        file_path: {
          type: DataType.STRING,
          allowNull: false,
        },
        upload_date: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
        },
        signed: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        signature_date: {
          type: DataType.DATEONLY,
          allowNull: true,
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
    await queryInterface.addIndex('contract_data', ['user_id'], {
      name: 'idx_contract_data_user_id',
      transaction,
    });

    await queryInterface.addIndex('salary_history', ['contract_id'], {
      name: 'idx_salary_history_contract_id',
      transaction,
    });

    await queryInterface.addIndex(
      'salary_history',
      ['contract_id', 'effective_date'],
      {
        name: 'idx_salary_history_contract_date',
        transaction,
      }
    );

    await queryInterface.addIndex('contract_documents', ['contract_id'], {
      name: 'idx_contract_documents_contract_id',
      transaction,
    });

    await queryInterface.addIndex('contract_documents', ['document_type'], {
      name: 'idx_contract_documents_type',
      transaction,
    });
  });

  console.log(
    'Created contract_data, salary_history, and contract_documents tables'
  );
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Drop tables (in reverse order due to foreign keys)
    await queryInterface.dropTable('contract_documents', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('salary_history', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('contract_data', {
      transaction,
      cascade: true,
    });

    // Drop enum types
    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_contract_data_working_hours_model"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_contract_data_compensation_type"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_salary_history_change_reason"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_contract_document_type"
    `,
      { transaction }
    );
  });

  console.log('Dropped contract_data tables and enum types');
};

