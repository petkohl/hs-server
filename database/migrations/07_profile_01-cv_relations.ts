import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // create cv_positions table (1:m)
      await queryInterface.createTable(
        { tableName: 'cv_positions', schema: 'profile' },
        {
          cv_position_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          cv_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'cvs', schema: 'profile' },
              key: 'cv_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          company: { type: DataType.STRING },
          title: { type: DataType.STRING },
          description: { type: DataType.STRING },
          tasks: { type: DataType.STRING },
          achievements: { type: DataType.STRING },
          date_start: { type: DataType.DATE },
          date_end: { type: DataType.DATE },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      await queryInterface.createTable(
        { tableName: 'cv_projects', schema: 'profile' },
        {
          cv_project_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          cv_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'cvs', schema: 'profile' },
              key: 'cv_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          cv_position_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'cv_positions', schema: 'profile' },
              key: 'cv_position_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          title: { type: DataType.STRING },
          description: { type: DataType.STRING },
          tasks: { type: DataType.STRING },
          achievements: { type: DataType.STRING },
          date_start: { type: DataType.DATE },
          date_end: { type: DataType.DATE },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      await queryInterface.createTable(
        { tableName: 'cv_education', schema: 'profile' },
        {
          cv_education_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          cv_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'cvs', schema: 'profile' },
              key: 'cv_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          institution: { type: DataType.STRING },
          title: { type: DataType.STRING },
          degree: { type: DataType.STRING },
          grade: { type: DataType.STRING },
          description: { type: DataType.STRING },
          date_start: { type: DataType.DATE },
          date_end: { type: DataType.DATE },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      await queryInterface.createTable(
        { tableName: 'cv_certificates', schema: 'profile' },
        {
          cv_certificate_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          cv_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'cvs', schema: 'profile' },
              key: 'cv_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          institution: { type: DataType.STRING },
          title: { type: DataType.STRING },
          description: { type: DataType.STRING },
          date_start: { type: DataType.DATE },
          date_end: { type: DataType.DATE },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      await queryInterface.createTable(
        { tableName: 'cv_life', schema: 'profile' },
        {
          cv_life_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          cv_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'cvs', schema: 'profile' },
              key: 'cv_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          title: { type: DataType.STRING },
          description: { type: DataType.STRING },
          date_start: { type: DataType.DATE },
          date_end: { type: DataType.DATE },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable(
        { tableName: 'cv_projects', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'cv_education', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'cv_certificates', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'cv_life', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'cv_positions', schema: 'profile' },
        { transaction, cascade: true }
      );
    });
  } catch (error) {
    console.error(error);
  }
};
