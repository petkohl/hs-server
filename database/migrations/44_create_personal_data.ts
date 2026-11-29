import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum types
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_personal_data_gender" AS ENUM (
        'male',
        'female',
        'diverse',
        'prefer_not_to_say'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_personal_data_marital_status" AS ENUM (
        'single',
        'married',
        'divorced',
        'widowed',
        'partnership'
      )
    `,
      { transaction }
    );

    // Create personal_data table
    await queryInterface.createTable(
      'personal_data',
      {
        personal_data_id: {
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
          comment: 'User this personal data belongs to (1:1 relationship)',
        },
        first_name: {
          type: DataType.STRING,
          allowNull: false,
        },
        last_name: {
          type: DataType.STRING,
          allowNull: false,
        },
        date_of_birth: {
          type: DataType.DATEONLY,
          allowNull: false,
        },
        gender: {
          type: DataType.ENUM('male', 'female', 'diverse', 'prefer_not_to_say'),
          allowNull: false,
        },
        nationality: {
          type: DataType.STRING,
          allowNull: false,
        },
        street: {
          type: DataType.STRING,
          allowNull: false,
        },
        house_number: {
          type: DataType.STRING,
          allowNull: false,
        },
        postal_code: {
          type: DataType.STRING,
          allowNull: false,
        },
        city: {
          type: DataType.STRING,
          allowNull: false,
        },
        country: {
          type: DataType.STRING,
          allowNull: false,
        },
        email: {
          type: DataType.STRING,
          allowNull: false,
        },
        phone: {
          type: DataType.STRING,
          allowNull: false,
        },
        mobile: {
          type: DataType.STRING,
          allowNull: true,
        },
        tax_id: {
          type: DataType.STRING,
          allowNull: true,
        },
        social_security_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        bank_account: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'IBAN Bank account number',
        },
        tax_class: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Tax class (Steuerklasse I-VI)',
        },
        religion: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Religious affiliation',
        },
        health_insurance: {
          type: DataType.STRING,
          allowNull: true,
          comment: 'Health insurance provider (Krankenkasse)',
        },
        disability_status: {
          type: DataType.BOOLEAN,
          allowNull: true,
          defaultValue: false,
          comment: 'Disability status (Schwerbehindertenstatus)',
        },
        driver_license: {
          type: DataType.BOOLEAN,
          allowNull: true,
          defaultValue: false,
          comment: 'Has driver license',
        },
        marital_status: {
          type: DataType.ENUM('single', 'married', 'divorced', 'widowed', 'partnership'),
          allowNull: false,
        },
        number_of_children: {
          type: DataType.INTEGER,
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

    // Create emergency_contacts table
    await queryInterface.createTable(
      'emergency_contacts',
      {
        emergency_contact_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        personal_data_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'personal_data',
            key: 'personal_data_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        name: {
          type: DataType.STRING,
          allowNull: false,
        },
        relationship: {
          type: DataType.STRING,
          allowNull: false,
        },
        phone: {
          type: DataType.STRING,
          allowNull: false,
        },
        email: {
          type: DataType.STRING,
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

    // Create children table
    await queryInterface.createTable(
      'children',
      {
        child_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        personal_data_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'personal_data',
            key: 'personal_data_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        name: {
          type: DataType.STRING,
          allowNull: false,
        },
        date_of_birth: {
          type: DataType.DATEONLY,
          allowNull: false,
        },
        eligible_for_benefits: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'Eligible for Kindergeld',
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
    await queryInterface.addIndex('personal_data', ['user_id'], {
      name: 'idx_personal_data_user_id',
      unique: true,
      transaction,
    });

    await queryInterface.addIndex('emergency_contacts', ['personal_data_id'], {
      name: 'idx_emergency_contacts_personal_data_id',
      transaction,
    });

    await queryInterface.addIndex('children', ['personal_data_id'], {
      name: 'idx_children_personal_data_id',
      transaction,
    });
  });

  console.log('Created personal_data, emergency_contacts, and children tables');
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Drop tables
    await queryInterface.dropTable('children', { transaction, cascade: true });
    await queryInterface.dropTable('emergency_contacts', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('personal_data', {
      transaction,
      cascade: true,
    });

    // Drop enum types
    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_personal_data_gender"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_personal_data_marital_status"
    `,
      { transaction }
    );
  });

  console.log('Dropped personal_data tables and enum types');
};

