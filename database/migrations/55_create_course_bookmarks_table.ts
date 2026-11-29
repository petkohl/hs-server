import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'course_bookmarks',
      {
        bookmark_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        course_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'courses',
            key: 'course_id',
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        notes: {
          type: DataType.TEXT,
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

    await queryInterface.addConstraint('course_bookmarks', {
      fields: ['course_id', 'user_id'],
      type: 'unique',
      name: 'unique_course_bookmark',
      transaction,
    });

    await queryInterface.addIndex('course_bookmarks', ['course_id'], { transaction });
    await queryInterface.addIndex('course_bookmarks', ['user_id'], { transaction });
  });
  console.log('Created course_bookmarks table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('course_bookmarks', { transaction });
  });
  console.log('Dropped course_bookmarks table');
};

