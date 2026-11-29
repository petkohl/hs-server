import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'job_postings',
        {
    job_posting_id: {
      type: DataType.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    position_id: {
      type: DataType.INTEGER,
      allowNull: false,
      references: {
        model: 'positions',
        key: 'position_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
      comment: 'Referenz zur Position',
    },
    title: {
      type: DataType.STRING,
      allowNull: false,
      comment: 'Titel der Stellenausschreibung (kann von Position abweichen)',
    },
    description: {
      type: DataType.TEXT,
      allowNull: true,
      comment: 'Beschreibung der Stelle',
    },
    requirements: {
      type: DataType.TEXT,
      allowNull: true,
      comment: 'Anforderungen an den Bewerber',
    },
    location: {
      type: DataType.STRING,
      allowNull: true,
      comment: 'Standort der Stelle',
    },
    employment_type: {
      type: DataType.ENUM('full_time', 'part_time', 'contract', 'internship', 'temporary'),
      allowNull: false,
      defaultValue: 'full_time',
      comment: 'Art der Beschäftigung',
    },
    status: {
      type: DataType.ENUM('preparation', 'online', 'offline', 'archived'),
      allowNull: false,
      defaultValue: 'preparation',
      comment: 'Status der Stellenausschreibung',
    },
    published_at: {
      type: DataType.DATE,
      allowNull: true,
      comment: 'Veröffentlichungsdatum',
    },
    application_deadline: {
      type: DataType.DATE,
      allowNull: true,
      comment: 'Bewerbungsfrist',
    },
    created_by: {
      type: DataType.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'user_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'User der die Ausschreibung erstellt hat',
    },
    hr_manager_id: {
      type: DataType.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'user_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'HR-Betreuer der die Stelle verwaltet',
    },
    company_id: {
      type: DataType.INTEGER,
      allowNull: true,
      references: {
        model: 'companies',
        key: 'company_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'Company für Betreuungsscope',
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

  // Add index on position_id for faster lookups
      await queryInterface.addIndex('job_postings', ['position_id'], {
        transaction,
      });
  
  // Add index on status for filtering
      await queryInterface.addIndex('job_postings', ['status'], {
        transaction,
      });
  
  // Add index on published_at for sorting
      await queryInterface.addIndex('job_postings', ['published_at'], {
        transaction,
      });

      // Add indexes for HR management
      await queryInterface.addIndex('job_postings', ['hr_manager_id'], {
        transaction,
      });
      await queryInterface.addIndex('job_postings', ['company_id'], {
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
      await queryInterface.dropTable('job_postings', {
        cascade: true,
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

