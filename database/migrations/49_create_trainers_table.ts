import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'trainers',
      {
        trainer_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        user_id: {
          type: DataType.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
          comment: 'NULL = externer Trainer',
        },
        first_name: {
          type: DataType.STRING(100),
          allowNull: false,
        },
        last_name: {
          type: DataType.STRING(100),
          allowNull: false,
        },
        email: {
          type: DataType.STRING(255),
          allowNull: false,
          unique: true,
        },
        phone: {
          type: DataType.STRING(50),
          allowNull: true,
        },
        company: {
          type: DataType.STRING(255),
          allowNull: true,
          comment: 'Firma bei externen Trainern',
        },
        bio: {
          type: DataType.TEXT,
          allowNull: true,
        },
        expertise: {
          type: DataType.TEXT,
          allowNull: true,
          comment: 'JSON Array mit Expertise-Bereichen',
        },
        hourly_rate: {
          type: DataType.DECIMAL(10, 2),
          allowNull: true,
        },
        is_external: {
          type: DataType.BOOLEAN,
          allowNull: false,
          defaultValue: false,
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

    await queryInterface.addIndex('trainers', ['user_id'], { transaction });
    await queryInterface.addIndex('trainers', ['email'], { transaction });
    await queryInterface.addIndex('trainers', ['is_active'], { transaction });
  });
  console.log('Created trainers table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('trainers', { transaction });
  });
  console.log('Dropped trainers table');
};
