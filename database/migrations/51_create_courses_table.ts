import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'courses',
      {
        course_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        title: {
          type: DataType.STRING(255),
          allowNull: false,
        },
        title_en: {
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
        course_code: {
          type: DataType.STRING(50),
          allowNull: true,
          unique: true,
        },
        category: {
          type: DataType.STRING(100),
          allowNull: true,
        },
        duration_hours: {
          type: DataType.DECIMAL(5, 2),
          allowNull: true,
        },
        level: {
          type: DataType.ENUM('beginner', 'intermediate', 'advanced', 'expert'),
          allowNull: true,
        },
        max_participants: {
          type: DataType.INTEGER,
          allowNull: true,
        },
        price: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        is_internal: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        is_mandatory: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        is_active: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        is_historical: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        created_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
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

    await queryInterface.addIndex('courses', ['course_code'], { transaction });
    await queryInterface.addIndex('courses', ['category'], { transaction });
    await queryInterface.addIndex('courses', ['is_active'], { transaction });
    await queryInterface.addIndex('courses', ['is_historical'], { transaction });
    await queryInterface.addIndex('courses', ['is_mandatory'], { transaction });
  });
  console.log('Created courses table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('courses', { transaction });
  });
  console.log('Dropped courses table');
};
