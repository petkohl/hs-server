import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  const transaction = await sequelize.transaction();

  try {
    await queryInterface.addColumn(
      'courses',
      'source_locale',
      {
        type: DataType.STRING(10),
        allowNull: false,
        defaultValue: 'de',
      },
      { transaction }
    );

    await queryInterface.createTable(
      'course_translations',
      {
        course_translation_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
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
        locale: {
          type: DataType.STRING(10),
          allowNull: false,
        },
        title: {
          type: DataType.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataType.TEXT,
          allowNull: true,
        },
        created_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updated_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
        },
      },
      { transaction }
    );

    await queryInterface.addConstraint('course_translations', {
      fields: ['course_id', 'locale'],
      type: 'unique',
      name: 'unique_course_locale_translation',
      transaction,
    });

    await queryInterface.addIndex('course_translations', ['course_id'], {
      name: 'idx_course_translations_course_id',
      transaction,
    });

    await queryInterface.addIndex('course_translations', ['locale'], {
      name: 'idx_course_translations_locale',
      transaction,
    });

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  const transaction = await sequelize.transaction();

  try {
    await queryInterface.dropTable('course_translations', { transaction });
    await queryInterface.removeColumn('courses', 'source_locale', { transaction });
    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};
