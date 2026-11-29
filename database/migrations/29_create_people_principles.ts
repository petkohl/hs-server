import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'people_principles',
        {
          principle_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          principle_key: {
            type: DataType.STRING,
            allowNull: false,
            unique: true,
            comment:
              'Unique identifier for the principle (e.g., "purpose_driven", "learning")',
          },
          principle_name: {
            type: DataType.STRING,
            allowNull: false,
            comment:
              'Display name of the principle (e.g., "Purpose-Driven", "Learning")',
          },
          level: {
            type: DataType.ENUM('STAFF', 'LEADERSHIP'),
            allowNull: false,
            comment: 'Level of the principle - STAFF or LEADERSHIP',
          },
          description: {
            type: DataType.TEXT,
            allowNull: false,
            comment: 'Description of the principle for the specific level',
          },
          sort_order: {
            type: DataType.INTEGER,
            allowNull: false,
            comment: 'Order/sequence for displaying principles',
          },
          is_active: {
            type: DataType.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            comment: 'Whether this principle is active and should be displayed',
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

      // Add indexes
      await queryInterface.addIndex('people_principles', ['principle_key'], {
        name: 'idx_people_principles_key',
        transaction,
      });
      await queryInterface.addIndex('people_principles', ['level'], {
        name: 'idx_people_principles_level',
        transaction,
      });
      await queryInterface.addIndex('people_principles', ['sort_order'], {
        name: 'idx_people_principles_sort_order',
        transaction,
      });
      await queryInterface.addIndex('people_principles', ['is_active'], {
        name: 'idx_people_principles_active',
        transaction,
      });

      // Create people_principle_ratings table
      await queryInterface.createTable(
        'people_principle_ratings',
        {
          rating_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          evaluated_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID of the user being evaluated',
          },
          evaluator_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID of the user doing the evaluation',
          },
          principle_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'people_principles',
              key: 'principle_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID of the principle being rated',
          },
          year: {
            type: DataType.INTEGER,
            allowNull: true,
            comment: 'Year of the evaluation (e.g., 2024)',
          },
          rating_value: {
            type: DataType.INTEGER,
            allowNull: false,
            validate: {
              min: 1,
              max: 5,
            },
            comment:
              'Rating value from 1 (wenig vorhanden) to 5 (voll vorhanden)',
          },
          comment: {
            type: DataType.TEXT,
            allowNull: true,
            comment: 'Optional comment explaining the rating',
          },
          is_self_evaluation: {
            type: DataType.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            comment:
              'Whether this is a self-evaluation (true) or evaluation by others (false)',
          },
          status: {
            type: DataType.ENUM('PENDING', 'DONE', 'EXPIRED'),
            allowNull: false,
            defaultValue: 'PENDING',
            comment: 'Status of the evaluation invitation',
          },
          completed_at: {
            type: DataType.DATE,
            allowNull: true,
            comment: 'When the evaluation was completed',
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

      // Create people_principle_invitations table
      await queryInterface.createTable(
        'people_principle_invitations',
        {
          invitation_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
          },
          evaluated_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID of the user being evaluated',
          },
          invited_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID of the user invited to evaluate',
          },
          invited_by_user_id: {
            type: DataType.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID of the user who sent the invitation',
          },
          year: {
            type: DataType.INTEGER,
            allowNull: true,
            comment: 'Year of the evaluation invitation (e.g., 2024)',
          },
          status: {
            type: DataType.ENUM('PENDING', 'DONE', 'EXPIRED'),
            allowNull: false,
            defaultValue: 'PENDING',
            comment: 'Status of the invitation',
          },
          expires_at: {
            type: DataType.DATE,
            allowNull: true,
            comment: 'When the invitation expires',
          },
          message: {
            type: DataType.TEXT,
            allowNull: true,
            comment: 'Optional message with the invitation',
          },
          done_at: {
            type: DataType.DATE,
            allowNull: true,
            comment: 'When the invitation was completed',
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

      // Add indexes for people_principle_ratings
      await queryInterface.addIndex(
        'people_principle_ratings',
        ['evaluated_user_id'],
        {
          name: 'idx_pp_ratings_evaluated_user',
          transaction,
        }
      );
      await queryInterface.addIndex(
        'people_principle_ratings',
        ['evaluator_user_id'],
        {
          name: 'idx_pp_ratings_evaluator_user',
          transaction,
        }
      );
      await queryInterface.addIndex(
        'people_principle_ratings',
        ['principle_id'],
        {
          name: 'idx_pp_ratings_principle',
          transaction,
        }
      );
      await queryInterface.addIndex(
        'people_principle_ratings',
        ['is_self_evaluation'],
        {
          name: 'idx_pp_ratings_self_eval',
          transaction,
        }
      );
      await queryInterface.addIndex('people_principle_ratings', ['year'], {
        name: 'idx_pp_ratings_year',
        transaction,
      });
      await queryInterface.addIndex(
        'people_principle_ratings',
        ['evaluated_user_id', 'principle_id', 'evaluator_user_id', 'year'],
        {
          name: 'idx_pp_ratings_unique_evaluation_year',
          unique: true,
          transaction,
        }
      );

      // Add indexes for people_principle_invitations
      await queryInterface.addIndex(
        'people_principle_invitations',
        ['evaluated_user_id'],
        {
          name: 'idx_pp_invitations_evaluated_user',
          transaction,
        }
      );
      await queryInterface.addIndex(
        'people_principle_invitations',
        ['invited_user_id'],
        {
          name: 'idx_pp_invitations_invited_user',
          transaction,
        }
      );
      await queryInterface.addIndex(
        'people_principle_invitations',
        ['status'],
        {
          name: 'idx_pp_invitations_status',
          transaction,
        }
      );
      await queryInterface.addIndex(
        'people_principle_invitations',
        ['expires_at'],
        {
          name: 'idx_pp_invitations_expires',
          transaction,
        }
      );
      await queryInterface.addIndex('people_principle_invitations', ['year'], {
        name: 'idx_pp_invitations_year',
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
      // Drop tables in reverse order due to foreign key constraints
      await queryInterface.dropTable('people_principle_ratings', {
        transaction,
        cascade: true,
      });
      await queryInterface.dropTable('people_principle_invitations', {
        transaction,
        cascade: true,
      });
      await queryInterface.dropTable('people_principles', {
        transaction,
        cascade: true,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
