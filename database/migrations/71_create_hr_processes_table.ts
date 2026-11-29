import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum for process types (all types from the start)
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_hr_processes_process_type" AS ENUM (
        'access_card',
        'adoption_foster_child',
        'address_change',
        'bank_account_change',
        'bav',
        'bonus_premium',
        'care_family_member',
        'care_leave',
        'certificate_creation',
        'certificates',
        'child_birth',
        'company_car',
        'contract_change',
        'contract_extension',
        'contract_signature',
        'death_family_member',
        'disability_status',
        'divorce',
        'driver_license_change',
        'emergency_contact_change',
        'employment_certificate',
        'employment_start',
        'exit',
        'expenses',
        'goal_agreement',
        'health_insurance_change',
        'homeoffice_status',
        'job_ticket',
        'laptop_phone',
        'license_check',
        'long_term_illness',
        'marriage',
        'maternity_protection',
        'name_change',
        'nationality_change',
        'one_time_payment',
        'parental_leave_request',
        'part_time_after_parental_leave',
        'part_time_full_time_change',
        'performance_review',
        'payslip',
        'pregnancy_notification',
        'preventive_care',
        'probation_end',
        'promotion',
        'religion_change',
        'sabbatical',
        'salary_increase',
        'sickness',
        'software_access',
        'special_leave',
        'tax_class_change',
        'termination',
        'training',
        'transfer',
        'travel_expense',
        'vacation',
        'warning',
        'work_accident',
        'workplace_change'
      )
    `,
      { transaction }
    );

    // Create enum for process status
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_hr_processes_status" AS ENUM (
        'draft',
        'pending',
        'approved',
        'rejected',
        'completed'
      )
    `,
      { transaction }
    );

    // Create hr_processes table
    await queryInterface.createTable(
      'hr_processes',
      {
        process_id: {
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
          comment: 'Employee this process is for',
        },
        process_type: {
          type: DataType.ENUM(
            'access_card',
            'adoption_foster_child',
            'address_change',
            'bank_account_change',
            'bav',
            'bonus_premium',
            'care_family_member',
            'care_leave',
            'certificate_creation',
            'certificates',
            'child_birth',
            'company_car',
            'contract_change',
            'contract_extension',
            'contract_signature',
            'death_family_member',
            'disability_status',
            'divorce',
            'driver_license_change',
            'emergency_contact_change',
            'employment_certificate',
            'employment_start',
            'exit',
            'expenses',
            'goal_agreement',
            'health_insurance_change',
            'homeoffice_status',
            'job_ticket',
            'laptop_phone',
            'license_check',
            'long_term_illness',
            'marriage',
            'maternity_protection',
            'name_change',
            'nationality_change',
            'one_time_payment',
            'parental_leave_request',
            'part_time_after_parental_leave',
            'part_time_full_time_change',
            'performance_review',
            'payslip',
            'pregnancy_notification',
            'preventive_care',
            'probation_end',
            'promotion',
            'religion_change',
            'sabbatical',
            'salary_increase',
            'sickness',
            'software_access',
            'special_leave',
            'tax_class_change',
            'termination',
            'training',
            'transfer',
            'travel_expense',
            'vacation',
            'warning',
            'work_accident',
            'workplace_change'
          ),
          allowNull: false,
          comment: 'Type of HR process',
        },
        status: {
          type: DataType.ENUM('draft', 'pending', 'approved', 'rejected', 'completed'),
          allowNull: false,
          defaultValue: 'draft',
          comment: 'Current status of the process',
        },
        initiated_by_user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'User who initiated the process',
        },
        approved_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'User who approved the process',
        },
        approval_date: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Date when the process was approved',
        },
        rejection_reason: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Reason for rejection if status is rejected',
        },
        process_data: {
          type: DataType.JSONB,
          allowNull: true,
          comment: 'Process-specific data (e.g. new department for transfer, amount for salary increase)',
        },
        current_approver_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'Current approver for the process',
        },
        start_date: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Start date for the process',
        },
        end_date: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'End date for the process',
        },
        details: {
          type: DataType.JSONB,
          allowNull: true,
          comment: 'Additional details for the process',
        },
        notes: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Notes for the process',
        },
        notified_roles: {
          type: DataType.JSONB,
          allowNull: true,
          defaultValue: [],
          comment: 'Array of roles that have been notified (hr, payroll, fk, it, ma)',
        },
        payroll_exported: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          comment: 'Whether the process has been exported to payroll',
        },
        payroll_exported_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Date when the process was exported to payroll',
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
      'hr_processes',
      ['user_id'],
      { transaction, name: 'idx_hr_processes_user_id' }
    );
    await queryInterface.addIndex(
      'hr_processes',
      ['process_type'],
      { transaction, name: 'idx_hr_processes_process_type' }
    );
    await queryInterface.addIndex(
      'hr_processes',
      ['status'],
      { transaction, name: 'idx_hr_processes_status' }
    );
    await queryInterface.addIndex(
      'hr_processes',
      ['initiated_by_user_id'],
      { transaction, name: 'idx_hr_processes_initiated_by' }
    );
    await queryInterface.addIndex(
      'hr_processes',
      ['current_approver_user_id'],
      { transaction, name: 'idx_hr_processes_current_approver' }
    );
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('hr_processes', { transaction });
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "public"."enum_hr_processes_process_type"',
      { transaction }
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "public"."enum_hr_processes_status"',
      { transaction }
    );
  });
};

