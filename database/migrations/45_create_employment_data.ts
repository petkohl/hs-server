import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum types
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_employment_data_employment_type" AS ENUM (
        'full_time',
        'part_time',
        'working_student',
        'intern',
        'apprentice',
        'freelancer',
        'mini_job',
        'midi_job'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_employment_data_work_location_type" AS ENUM (
        'office',
        'remote',
        'hybrid'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_employment_data_contract_status" AS ENUM (
        'active',
        'probation',
        'notice_period',
        'terminated',
        'suspended',
        'parental_leave',
        'maternity_leave',
        'care_leave',
        'long_term_sick',
        'sabbatical',
        'pre_retirement_active',
        'pre_retirement_passive',
        'retired',
        'resigned_by_employee',
        'resigned_by_employer',
        'mutual_termination',
        'contract_expired',
        'deceased',
        'onboarding',
        'offboarding'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_employment_data_contract_type" AS ENUM (
        'permanent',
        'fixed_term',
        'freelance_contract'
      )
    `,
      { transaction }
    );

    // Create employment_data table
    await queryInterface.createTable(
      'employment_data',
      {
        employment_data_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          unique: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
          comment: 'User this employment data belongs to (1:1 relationship)',
        },
        employee_number: {
          type: DataType.STRING,
          allowNull: false,
          unique: true,
          comment: 'Personalnummer',
        },
        start_date: {
          type: DataType.DATEONLY,
          allowNull: false,
          comment: 'Eintrittsdatum',
        },
        end_date: {
          type: DataType.DATEONLY,
          allowNull: true,
          comment: 'Austrittsdatum',
        },
        probation_end_date: {
          type: DataType.DATEONLY,
          allowNull: true,
          comment: 'Ende der Probezeit',
        },
        employment_type: {
          type: DataType.ENUM(
            'full_time',
            'part_time',
            'working_student',
            'intern',
            'apprentice',
            'freelancer',
            'mini_job',
            'midi_job'
          ),
          allowNull: false,
        },
        department: {
          type: DataType.STRING,
          allowNull: false,
        },
        cost_center: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Kostenstelle',
        },
        supervisor_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'Vorgesetzter',
        },
        position_title: {
          type: DataType.STRING,
          allowNull: false,
        },
        work_location: {
          type: DataType.STRING,
          allowNull: false,
          comment: 'Arbeitsort',
        },
        remote_work_percentage: {
          type: DataType.INTEGER,
          allowNull: true,
          comment: 'Homeoffice-Anteil (0-100%)',
        },
        work_location_type: {
          type: DataType.ENUM('office', 'remote', 'hybrid'),
          allowNull: false,
          defaultValue: 'office',
        },
        contract_status: {
          type: DataType.ENUM(
            'active',
            'probation',
            'notice_period',
            'terminated',
            'suspended',
            'parental_leave',
            'maternity_leave',
            'care_leave',
            'long_term_sick',
            'sabbatical',
            'pre_retirement_active',
            'pre_retirement_passive',
            'retired',
            'resigned_by_employee',
            'resigned_by_employer',
            'mutual_termination',
            'contract_expired',
            'deceased',
            'onboarding',
            'offboarding'
          ),
          allowNull: false,
          defaultValue: 'probation',
        },
        contract_type: {
          type: DataType.ENUM('permanent', 'fixed_term', 'freelance_contract'),
          allowNull: false,
          defaultValue: 'permanent',
          comment: 'Unbefristet / Befristet / Werkvertrag',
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
    await queryInterface.addIndex('employment_data', ['user_id'], {
      name: 'idx_employment_data_user_id',
      unique: true,
      transaction,
    });

    await queryInterface.addIndex('employment_data', ['employee_number'], {
      name: 'idx_employment_data_employee_number',
      unique: true,
      transaction,
    });

    await queryInterface.addIndex('employment_data', ['supervisor_user_id'], {
      name: 'idx_employment_data_supervisor',
      transaction,
    });

    await queryInterface.addIndex('employment_data', ['department'], {
      name: 'idx_employment_data_department',
      transaction,
    });

    await queryInterface.addIndex('employment_data', ['contract_status'], {
      name: 'idx_employment_data_status',
      transaction,
    });
  });

  console.log('Created employment_data table with enums and indexes');
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Drop table
    await queryInterface.dropTable('employment_data', { transaction });

    // Drop enum types
    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_employment_data_employment_type"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_employment_data_work_location_type"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_employment_data_contract_status"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_employment_data_contract_type"
    `,
      { transaction }
    );
  });

  console.log('Dropped employment_data table and enum types');
};

