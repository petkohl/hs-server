import type { Migration } from '../migrate.ts';

export const up: Migration = async ({ context: { queryInterface, sequelize, DataType } }) => {
  await sequelize.transaction(async (transaction) => {
    // Training Certificates Table - Zertifikate nach Abschluss
    await queryInterface.createTable(
      'training_certificates',
      {
        training_certificate_id: {
          type: DataType.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        training_module_id: {
          type: DataType.INTEGER,
          allowNull: false,
          references: {
            model: 'training_modules',
            key: 'training_module_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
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
        },
        certificate_url: {
          type: DataType.STRING(1000),
          allowNull: true,
          comment: 'URL zum generierten Zertifikat (PDF)',
        },
        issued_at: {
          type: DataType.DATE,
          allowNull: false,
          defaultValue: DataType.NOW,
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

    // Unique constraint: Ein Benutzer kann nur ein Zertifikat pro Training haben
    await queryInterface.addIndex(
      'training_certificates',
      ['training_module_id', 'user_id'],
      {
        unique: true,
        name: 'unique_training_certificate',
        transaction,
      }
    );
  });
  console.log('Created training_certificates table');
};

export const down: Migration = async ({ context: { queryInterface, sequelize } }) => {
  await sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('training_certificates', { transaction });
  });
  console.log('Dropped training_certificates table');
};
