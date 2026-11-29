import type { Migration } from '../migrate.ts';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Create enum type for invitation status
    await queryInterface.sequelize.query(`
      CREATE TYPE enum_okr_invitation_status AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'KEY_RESULT_CREATED');
    `, { transaction });

    // Create okr_invitations table
    await queryInterface.createTable(
      { tableName: 'okr_invitations' },
      {
        invitation_id: {
          type: DataType.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        objective_id: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'The OKR objective this invitation is for',
          references: {
            model: 'okr_objectives',
            key: 'objective_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        invited_by_user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'The user who created the invitation (objective owner)',
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        invited_user_id: {
          type: DataType.INTEGER,
          allowNull: false,
          comment: 'The user who is invited to contribute key results',
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        status: {
          type: DataType.ENUM('PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'KEY_RESULT_CREATED'),
          allowNull: false,
          defaultValue: 'PENDING',
          comment: 'Status of the invitation',
        },
        message: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'Optional message from the inviter',
        },
        expires_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'When the invitation expires (optional)',
        },
        responded_at: {
          type: DataType.DATE,
          allowNull: true,
          comment: 'When the invitation was accepted or declined',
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
    await queryInterface.addIndex('okr_invitations', ['objective_id'], {
      transaction,
    });
    await queryInterface.addIndex('okr_invitations', ['invited_user_id'], {
      transaction,
    });
    await queryInterface.addIndex('okr_invitations', ['status'], {
      transaction,
    });
    await queryInterface.addIndex('okr_invitations', ['invited_by_user_id', 'invited_user_id'], {
      transaction,
    });
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('okr_invitations', { transaction });
    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS enum_okr_invitation_status;
    `, { transaction });
  });
};
