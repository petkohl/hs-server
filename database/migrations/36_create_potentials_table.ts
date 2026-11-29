import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum types
    await queryInterface.sequelize.query(`
      CREATE TYPE "public"."enum_potential_category" AS ENUM (
        'vertical_development_focus',
        'horizontal_development_focus', 
        'grow_in_current_position',
        'development_review_required'
      )
    `, { transaction });

    await queryInterface.sequelize.query(`
      CREATE TYPE "public"."enum_potential_assessment_type" AS ENUM (
        'self_assessment',
        'hr_assessment'
      )
    `, { transaction });

    // Create potentials table
    await queryInterface.createTable(
      'potentials',
      {
        potential_id: {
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
          comment: 'User whose potential is being assessed',
        },
        year: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'Year of the potential assessment',
        },
        category: {
          type: DataType.ENUM(...Object.values(['vertical_development_focus', 'horizontal_development_focus', 'grow_in_current_position', 'development_review_required'])),
          allowNull: false,
          comment: 'Potential category assigned',
        },
        assessment_type: {
          type: DataType.ENUM(...Object.values(['self_assessment', 'hr_assessment'])),
          allowNull: false,
          comment: 'Type of assessment (self or HR)',
        },
        comment: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Optional comment about the potential assessment',
        },
        assessed_by_user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'HR user who made the assessment (null for self-assessments)',
        },
        related_self_assessment_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'potentials',
            key: 'potential_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
          comment: 'Referenz zur zugehörigen Selbstbewertung (für HR-Bewertungen)',
        },
        status: {
          type: DataType.ENUM('DRAFT', 'SUBMITTED', 'APPROVED'),
          allowNull: false,
          defaultValue: 'DRAFT',
          comment: 'Status of the potential assessment',
        },
        submitted_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Date when the assessment was submitted',
        },
        approved_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'Date when the assessment was approved',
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
    await queryInterface.addIndex('potentials', ['user_id', 'year'], {
      name: 'idx_potentials_user_year',
      transaction,
    });

    await queryInterface.addIndex('potentials', ['year', 'assessment_type'], {
      name: 'idx_potentials_year_type',
      transaction,
    });

    await queryInterface.addIndex('potentials', ['assessed_by_user_id'], {
      name: 'idx_potentials_assessed_by',
      transaction,
    });

    await queryInterface.addIndex('potentials', ['related_self_assessment_id'], {
      name: 'idx_potentials_related_self_assessment_id',
      transaction,
    });
  });

  console.log('Created potentials table with enums and indexes');
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Drop table
    await queryInterface.dropTable('potentials', { transaction });

    // Drop enum types
    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "public"."enum_potential_category"
    `, { transaction });

    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "public"."enum_potential_assessment_type"
    `, { transaction });
  });

  console.log('Dropped potentials table and enum types');
};
