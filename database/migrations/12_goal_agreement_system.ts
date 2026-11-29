import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Rating Scales
    await queryInterface.createTable(
      { tableName: 'compass_rating_scales' },
      {
        compass_rating_scale_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        point: { type: DataType.INTEGER, allowNull: false, unique: true },
        rating: { type: DataType.STRING, allowNull: false },
        description: { type: DataType.TEXT, allowNull: false },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    await queryInterface.createTable(
      { tableName: 'lead_rating_scales' },
      {
        lead_rating_scale_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    await queryInterface.createTable(
      { tableName: 'navi_rating_scales' },
      {
        navi_rating_scale_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    // Goal Agreement Templates
    await queryInterface.createTable(
      { tableName: 'goal_agreement_templates' },
      {
        template_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        title: { type: DataType.STRING, allowNull: false },
        year: { type: DataType.DATE, allowNull: false },
        start_date: { type: DataType.DATE, allowNull: false },
        end_date: { type: DataType.DATE, allowNull: false },
        development_goals: { type: DataType.BOOLEAN, allowNull: false, defaultValue: false },
        development_goals_text: { type: DataType.TEXT, allowNull: true },
        rating_scale_type: {
          type: DataType.ENUM('COMPASS', 'LEAD', 'NAVI', 'OKR'),
          allowNull: false,
        },
        company_id: { type: DataType.INTEGER, allowNull: false },
        max_goals: { type: DataType.INTEGER, allowNull: false },
        status: {
          type: DataType.ENUM('CONFIGURED', 'ACTIVATED', 'COMPLETED'),
          allowNull: false,
          defaultValue: 'CONFIGURED',
        },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    // Goal Agreement Instances (eine pro Template)
    await queryInterface.createTable(
      { tableName: 'goal_agreement_instances' },
      {
        instance_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        template_id: { type: DataType.INTEGER, allowNull: false },
        company_id: { type: DataType.INTEGER, allowNull: false },
        title: { type: DataType.STRING, allowNull: false },
        year: { type: DataType.DATE, allowNull: false },
        start_date: { type: DataType.DATE, allowNull: false },
        end_date: { type: DataType.DATE, allowNull: false },
        development_goals: { type: DataType.BOOLEAN, allowNull: false, defaultValue: false },
        development_goals_text: { type: DataType.TEXT, allowNull: true },
        max_goals: { type: DataType.INTEGER, allowNull: false },
        rating_scale_type: {
          type: DataType.ENUM('COMPASS', 'LEAD', 'NAVI', 'OKR'),
          allowNull: false,
        },
        status: {
          type: DataType.ENUM('ACTIVE', 'COMPLETED'),
          allowNull: false,
          defaultValue: 'ACTIVE',
        },
        activated_at: { type: DataType.DATE, allowNull: true },
        completed_at: { type: DataType.DATE, allowNull: true },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    // User Instances (eine pro User pro Instance)
    await queryInterface.createTable(
      { tableName: 'user_instances' },
      {
        user_instance_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataType.INTEGER, allowNull: false },
        instance_id: { type: DataType.INTEGER, allowNull: false },
        status: {
          type: DataType.ENUM('PENDING', 'IN_PROGRESS', 'INTERIM_REVIEW', 'FINAL_REVIEW', 'COMPLETED'),
          allowNull: false,
          defaultValue: 'PENDING',
        },
        started_at: { type: DataType.DATE, allowNull: true },
        completed_at: { type: DataType.DATE, allowNull: true },
        interim_review_at: { type: DataType.DATE, allowNull: true },
        confirmed_at: { type: DataType.DATE, allowNull: true },
        development_goals_text: { type: DataType.TEXT, allowNull: true },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    // Goals (eine pro User Instance)
    await queryInterface.createTable(
      { tableName: 'agoals' },
      {
        agoal_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        user_instance_id: { type: DataType.INTEGER, allowNull: false },
        content: { type: DataType.TEXT, allowNull: false },
        order_index: { type: DataType.INTEGER, allowNull: false },
        weight: {
          type: DataType.INTEGER,
          allowNull: false,
          defaultValue: 100,
        },
        rating: { type: DataType.INTEGER, allowNull: true },
        rating_comment: { type: DataType.TEXT, allowNull: true },
        is_completed: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        completed_at: { type: DataType.DATE, allowNull: true },
        is_on_track: {
          type: DataType.BOOLEAN,
          allowNull: true,
        },
        interim_comment: {
          type: DataType.TEXT,
          allowNull: true,
        },
        created_at: { type: DataType.DATE, allowNull: false },
        updated_at: { type: DataType.DATE, allowNull: false },
      },
      { transaction }
    );

    // Foreign Key Constraints
    await queryInterface.addConstraint('goal_agreement_templates', {
      fields: ['company_id'],
      type: 'foreign key',
      references: { table: 'companies', field: 'company_id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    await queryInterface.addConstraint('goal_agreement_instances', {
      fields: ['template_id'],
      type: 'foreign key',
      references: { table: 'goal_agreement_templates', field: 'template_id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    await queryInterface.addConstraint('goal_agreement_instances', {
      fields: ['company_id'],
      type: 'foreign key',
      references: { table: 'companies', field: 'company_id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    await queryInterface.addConstraint('user_instances', {
      fields: ['user_id'],
      type: 'foreign key',
      references: { table: 'users', field: 'user_id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    await queryInterface.addConstraint('user_instances', {
      fields: ['instance_id'],
      type: 'foreign key',
      references: { table: 'goal_agreement_instances', field: 'instance_id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    await queryInterface.addConstraint('agoals', {
      fields: ['user_instance_id'],
      type: 'foreign key',
      references: { table: 'user_instances', field: 'user_instance_id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      transaction,
    });

    // Unique constraint: one user instance per user per instance
    await queryInterface.addConstraint('user_instances', {
      fields: ['user_id', 'instance_id'],
      type: 'unique',
      transaction,
    });
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable(
      { tableName: 'agoals' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'user_instances' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'goal_agreement_instances' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'goal_agreement_templates' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'navi_rating_scales' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'lead_rating_scales' },
      { transaction, cascade: true }
    );
    await queryInterface.dropTable(
      { tableName: 'compass_rating_scales' },
      { transaction, cascade: true }
    );
  });
};
