import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'learning_skills',
      {
        skill_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        name: {
          type: DataType.STRING(255),
          allowNull: false,
          unique: true,
        },
        name_en: {
          type: DataType.STRING(255),
          allowNull: true,
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        description_en: {
          type: DataType.TEXT,
          allowNull: true,
        },
        category: {
          type: DataType.STRING(100),
          allowNull: true,
          comment: 'z.B. Technical, Soft Skills, Leadership',
        },
        level: {
          type: DataType.ENUM('beginner', 'intermediate', 'advanced', 'expert'),
          allowNull: true,
        },
        is_active: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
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

    await queryInterface.addIndex('learning_skills', ['name'], { transaction });
    await queryInterface.addIndex('learning_skills', ['category'], { transaction });
    await queryInterface.addIndex('learning_skills', ['is_active'], { transaction });
  });
  console.log('Created learning_skills table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('learning_skills', { transaction });
  });
  console.log('Dropped learning_skills table');
};
