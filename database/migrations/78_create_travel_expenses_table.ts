import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum for transportation type
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_travel_expenses_transportation_type" AS ENUM (
        'private_car',
        'company_car',
        'train',
        'flight',
        'public_transport',
        'other'
      )
    `,
      { transaction }
    );

    // Create travel_expenses table
    await queryInterface.createTable(
      'travel_expenses',
      {
        travel_expense_id: {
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
          comment: 'Employee this travel expense belongs to',
        },
        // Person
        employee_name: {
          type: DataType.STRING,
          allowNull: false,
        },
        employee_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        department: {
          type: DataType.STRING,
          allowNull: false,
        },
        cost_center: {
          type: DataType.STRING,
          allowNull: true,
        },
        // Reisedaten
        travel_purpose: {
          type: DataType.TEXT,
          allowNull: false,
          comment: 'Konkreter beruflicher Anlass',
        },
        travel_start_date: {
          type: DataType.DATEONLY,
          allowNull: false,
        },
        travel_start_time: {
          type: DataType.TIME,
          allowNull: true,
        },
        travel_end_date: {
          type: DataType.DATEONLY,
          allowNull: false,
        },
        travel_end_time: {
          type: DataType.TIME,
          allowNull: true,
        },
        departure_location: {
          type: DataType.STRING,
          allowNull: false,
        },
        destination: {
          type: DataType.STRING,
          allowNull: false,
        },
        travel_days: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        // Verkehrsmittel
        transportation_type: {
          type: DataType.ENUM(
            'private_car',
            'company_car',
            'train',
            'flight',
            'public_transport',
            'other'
          ),
          allowNull: false,
        },
        kilometers: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        route_from: {
          type: DataType.STRING,
          allowNull: true,
        },
        route_to: {
          type: DataType.STRING,
          allowNull: true,
        },
        license_plate: {
          type: DataType.STRING,
          allowNull: true,
        },
        // Übernachtung
        accommodation_location: {
          type: DataType.STRING,
          allowNull: true,
        },
        accommodation_dates: {
          type: DataType.STRING,
          allowNull: true,
        },
        cost_per_night: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        total_accommodation_cost: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        accommodation_receipt: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        // Verpflegungspauschale
        daily_absence_duration: {
          type: DataType.STRING,
          allowNull: true,
        },
        daily_allowance: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        meal_reductions: {
          type: DataType.TEXT,
          allowNull: true,
        },
        // Einzelkosten
        parking_fees: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        parking_payment_date: {
          type: DataType.DATEONLY,
          allowNull: true,
        },
        parking_payment_method: {
          type: DataType.STRING,
          allowNull: true,
        },
        parking_receipt_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        toll: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        toll_payment_date: {
          type: DataType.DATEONLY,
          allowNull: true,
        },
        toll_payment_method: {
          type: DataType.STRING,
          allowNull: true,
        },
        toll_receipt_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        taxi: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        taxi_payment_date: {
          type: DataType.DATEONLY,
          allowNull: true,
        },
        taxi_payment_method: {
          type: DataType.STRING,
          allowNull: true,
        },
        taxi_receipt_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        baggage: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        baggage_payment_date: {
          type: DataType.DATEONLY,
          allowNull: true,
        },
        baggage_payment_method: {
          type: DataType.STRING,
          allowNull: true,
        },
        baggage_receipt_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        phone_internet: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        phone_internet_payment_date: {
          type: DataType.DATEONLY,
          allowNull: true,
        },
        phone_internet_payment_method: {
          type: DataType.STRING,
          allowNull: true,
        },
        phone_internet_receipt_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        other_expenses: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        other_payment_date: {
          type: DataType.DATEONLY,
          allowNull: true,
        },
        other_payment_method: {
          type: DataType.STRING,
          allowNull: true,
        },
        other_receipt_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        other_description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        // Abrechnungssumme
        subtotal_transportation: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        subtotal_accommodation: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        subtotal_meals: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        subtotal_other: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        total_amount: {
          type: DataType.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0,
        },
        advance_payment: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        company_card_amount: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        reimbursement_amount: {
          type: DataType.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0,
        },
        // Bestätigungen
        expense_date: {
          type: DataType.DATEONLY,
          allowNull: false,
        },
        employee_signature: {
          type: DataType.STRING,
          allowNull: true,
        },
        supervisor_approval: {
          type: DataType.STRING,
          allowNull: true,
        },
        // Steuerlich wichtig
        project: {
          type: DataType.STRING,
          allowNull: true,
        },
        customer_number: {
          type: DataType.STRING,
          allowNull: true,
        },
        cost_center_additional: {
          type: DataType.STRING,
          allowNull: true,
        },
        // Process relation
        related_process_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'hr_processes',
            key: 'process_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'Related HR process',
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
      'travel_expenses',
      ['user_id'],
      { transaction }
    );
    await queryInterface.addIndex(
      'travel_expenses',
      ['travel_start_date'],
      { transaction }
    );
    await queryInterface.addIndex(
      'travel_expenses',
      ['related_process_id'],
      { transaction }
    );
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('travel_expenses', { transaction });
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "public"."enum_travel_expenses_transportation_type"',
      { transaction }
    );
  });
};

