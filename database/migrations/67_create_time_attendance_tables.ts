import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum types
    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_time_entries_entry_type" AS ENUM (
        'work',
        'absence'
      )
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      CREATE TYPE "public"."enum_absence_requests_status" AS ENUM (
        'pending',
        'approved',
        'rejected'
      )
    `,
      { transaction }
    );

    // Create time_attendance_settings table
    await queryInterface.createTable(
      'time_attendance_settings',
      {
        time_attendance_settings_id: {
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
          comment: 'User this setting belongs to (1:1 relationship)',
        },
        weekly_hours: {
          type: DataType.DECIMAL(5, 2),
          allowNull: false,
          comment: 'Wochenarbeitszeit in Stunden',
        },
        annual_vacation_days: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'Jährliche Urlaubstage',
        },
        current_year: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'Jahr für das die Einstellungen gelten',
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

    // Create absence_types table (Master data)
    await queryInterface.createTable(
      'absence_types',
      {
        absence_type_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        key: {
          type: DataType.STRING,
          allowNull: false,
          unique: true,
          comment: 'Eindeutiger Schlüssel (z.B. vacation, sick, wedding)',
        },
        name_de: {
          type: DataType.STRING,
          allowNull: false,
          comment: 'Deutsche Bezeichnung',
        },
        name_en: {
          type: DataType.STRING,
          allowNull: false,
          comment: 'Englische Bezeichnung',
        },
        requires_manager_approval: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'Braucht Manager-Freigabe?',
        },
        requires_hr_approval: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'Braucht HR-Freigabe?',
        },
        deducts_from_vacation: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          comment: 'Zählt als Urlaubstag?',
        },
        is_active: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'Typ aktiv?',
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

    // Create time_entries table
    await queryInterface.createTable(
      'time_entries',
      {
        time_entry_id: {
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
          comment: 'User this time entry belongs to',
        },
        entry_date: {
          type: DataType.DATEONLY,
          allowNull: false,
          comment: 'Datum der Zeiterfassung',
        },
        hours_worked: {
          type: DataType.DECIMAL(5, 2),
          allowNull: false,
          comment: 'Gearbeitete Stunden',
        },
        entry_type: {
          type: DataType.ENUM('work', 'absence'),
          allowNull: false,
          defaultValue: 'work',
          comment: 'Arbeit oder Abwesenheit',
        },
        absence_type_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'absence_types',
            key: 'absence_type_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'Nur bei Abwesenheit',
        },
        notes: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Optional: Notizen',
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

    // Create absence_requests table
    await queryInterface.createTable(
      'absence_requests',
      {
        absence_request_id: {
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
          comment: 'Antragsteller',
        },
        absence_type_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'absence_types',
            key: 'absence_type_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT',
          comment: 'Art der Abwesenheit',
        },
        start_date: {
          type: DataType.DATEONLY,
          allowNull: false,
          comment: 'Startdatum',
        },
        end_date: {
          type: DataType.DATEONLY,
          allowNull: false,
          comment: 'Enddatum',
        },
        days_count: {
          type: DataType.DECIMAL(5, 2),
          allowNull: false,
          comment: 'Anzahl der Tage (kann auch halbe Tage sein)',
        },
        reason: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Begründung (optional)',
        },
        status: {
          type: DataType.ENUM('pending', 'approved', 'rejected'),
          allowNull: false,
          defaultValue: 'pending',
          comment: 'Status des Antrags',
        },
        manager_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'Zuständiger Manager',
        },
        manager_approved_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Manager-Freigabe Zeitpunkt',
        },
        manager_rejected_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Manager-Ablehnung Zeitpunkt',
        },
        manager_rejection_reason: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Ablehnungsgrund vom Manager',
        },
        hr_approved_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'HR-Freigabe Zeitpunkt',
        },
        hr_rejected_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'HR-Ablehnung Zeitpunkt',
        },
        hr_rejection_reason: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Ablehnungsgrund von HR',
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
          comment: 'Wer hat final freigegeben',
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

    // Create absence_request_dates table
    await queryInterface.createTable(
      'absence_request_dates',
      {
        absence_request_date_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        absence_request_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'absence_requests',
            key: 'absence_request_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
          comment: 'Zugehöriger Antrag',
        },
        date: {
          type: DataType.DATEONLY,
          allowNull: false,
          comment: 'Einzelner Tag',
        },
        hours: {
          type: DataType.DECIMAL(5, 2),
          allowNull: false,
          comment: 'Stunden an diesem Tag (z.B. 8.0 für ganzen Tag, 4.0 für halben Tag)',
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
    await queryInterface.addIndex('time_attendance_settings', ['user_id'], {
      name: 'idx_time_attendance_settings_user_id',
      unique: true,
      transaction,
    });

    await queryInterface.addIndex('absence_types', ['key'], {
      name: 'idx_absence_types_key',
      unique: true,
      transaction,
    });

    await queryInterface.addIndex('absence_types', ['is_active'], {
      name: 'idx_absence_types_is_active',
      transaction,
    });

    await queryInterface.addIndex('time_entries', ['user_id'], {
      name: 'idx_time_entries_user_id',
      transaction,
    });

    await queryInterface.addIndex('time_entries', ['entry_date'], {
      name: 'idx_time_entries_entry_date',
      transaction,
    });

    await queryInterface.addIndex(
      'time_entries',
      ['user_id', 'entry_date'],
      {
        name: 'idx_time_entries_user_date',
        unique: true,
        transaction,
      }
    );

    await queryInterface.addIndex('absence_requests', ['user_id'], {
      name: 'idx_absence_requests_user_id',
      transaction,
    });

    await queryInterface.addIndex('absence_requests', ['status'], {
      name: 'idx_absence_requests_status',
      transaction,
    });

    await queryInterface.addIndex('absence_requests', ['manager_id'], {
      name: 'idx_absence_requests_manager_id',
      transaction,
    });

    await queryInterface.addIndex('absence_requests', ['absence_type_id'], {
      name: 'idx_absence_requests_absence_type_id',
      transaction,
    });

    await queryInterface.addIndex(
      'absence_request_dates',
      ['absence_request_id'],
      {
        name: 'idx_absence_request_dates_request_id',
        transaction,
      }
    );

    await queryInterface.addIndex('absence_request_dates', ['date'], {
      name: 'idx_absence_request_dates_date',
      transaction,
    });
  });

  console.log('Created time attendance tables with enums and indexes');
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Drop tables (in reverse order due to foreign keys)
    await queryInterface.dropTable('absence_request_dates', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('absence_requests', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('time_entries', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('absence_types', {
      transaction,
      cascade: true,
    });
    await queryInterface.dropTable('time_attendance_settings', {
      transaction,
      cascade: true,
    });

    // Drop enum types
    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_time_entries_entry_type"
    `,
      { transaction }
    );

    await queryInterface.sequelize.query(
      `
      DROP TYPE IF EXISTS "public"."enum_absence_requests_status"
    `,
      { transaction }
    );
  });

  console.log('Dropped time attendance tables and enum types');
};

