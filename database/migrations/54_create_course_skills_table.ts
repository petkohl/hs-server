import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'course_skills',
      {
        course_skill_id: {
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
        skill_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'learning_skills',
            key: 'skill_id',
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        proficiency_level: {
          type: DataType.ENUM('beginner', 'intermediate', 'advanced', 'expert'),
          allowNull: true,
          comment: 'Welches Level wird nach dem Kurs erreicht',
        },
        is_primary: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          comment: 'Haupt-Lernziel des Kurses',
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

    await queryInterface.addConstraint('course_skills', {
      fields: ['course_id', 'skill_id'],
      type: 'unique',
      name: 'unique_course_skill',
      transaction,
    });

    await queryInterface.addIndex('course_skills', ['course_id'], { transaction });
    await queryInterface.addIndex('course_skills', ['skill_id'], { transaction });
    await queryInterface.addIndex('course_skills', ['is_primary'], { transaction });
  });
  console.log('Created course_skills table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('course_skills', { transaction });
  });
  console.log('Dropped course_skills table');
};
