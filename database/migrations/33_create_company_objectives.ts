import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable('company_objectives', {
    objective_id: {
      type: DataType.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    company_id: {
      type: DataType.INTEGER,
      allowNull: true, // null = global objective, number = company-specific
      comment: 'null for global objectives, company_id for company-specific objectives',
      // Note: No foreign key constraint due to nullable field
    },
    year: {
      type: DataType.INTEGER,
      allowNull: false,
      comment: 'Year for which this objective is set',
    },
    category: {
      type: DataType.STRING,
      allowNull: false,
      comment: 'Category of the objective (e.g., Entwicklung/F&E, Finanzen, HR/People & Culture)',
    },
    title: {
      type: DataType.STRING,
      allowNull: false,
      comment: 'Title of the objective',
    },
    description: {
      type: DataType.TEXT,
      allowNull: true,
      comment: 'Detailed description of the objective',
    },
    targets: {
      type: DataType.JSON,
      allowNull: true,
      comment: 'Array of target strings',
    },
    timeframe: {
      type: DataType.STRING,
      allowNull: true,
      comment: 'Timeframe for achieving the objective',
    },
    is_active: {
      type: DataType.BOOLEAN,
      defaultValue: true,
      allowNull: false,
      comment: 'Whether this objective is active',
    },
    sort_order: {
      type: DataType.INTEGER,
      allowNull: true,
      comment: 'Sort order for display within category and year',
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
  });

  // Add indexes for better query performance
  await queryInterface.addIndex('company_objectives', {
    fields: ['company_id', 'year'],
    name: 'company_objectives_company_year_idx',
  });

  await queryInterface.addIndex('company_objectives', {
    fields: ['year'],
    name: 'company_objectives_year_idx',
  });

  await queryInterface.addIndex('company_objectives', {
    fields: ['category'],
    name: 'company_objectives_category_idx',
  });

  await queryInterface.addIndex('company_objectives', {
    fields: ['company_id'],
    name: 'company_objectives_company_idx',
  });

  // Add unique constraint to prevent duplicate objectives
  // for the same company/year/category/title combination
  await queryInterface.addIndex('company_objectives', {
    fields: ['company_id', 'year', 'category', 'title'],
    unique: true,
    name: 'company_objectives_unique_idx',
  });
    });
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
      await queryInterface.dropTable('company_objectives');
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
