import type { Migration } from '../types';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  await sequelize.transaction(async (transaction) => {
    // 1. Füge Inheritance-Felder hinzu
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'inherits_from_template_id',
      {
        type: DataType.INTEGER,
        allowNull: true,
        references: {
          model: { tableName: 'goal_agreement_templates' },
          key: 'template_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Referenz zu übergeordnetem Template (für Inheritance)',
      },
      { transaction }
    );

    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'inherits_from_company_id',
      {
        type: DataType.INTEGER,
        allowNull: true,
        defaultValue: 1, // System-Company als Default
        references: {
          model: { tableName: 'companies' },
          key: 'company_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Company-ID des Parent-Templates (für System-Templates)',
      },
      { transaction }
    );

    // 2. Füge Level-Support hinzu
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'target_level',
      {
        type: DataType.INTEGER,
        allowNull: true,
        comment: 'Ziel-Level (z.B. 1=Management, 2=Mitarbeiter). NULL = alle Levels',
      },
      { transaction }
    );

    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'target_level_operator',
      {
        type: DataType.ENUM('exact', 'min', 'max', 'range'),
        allowNull: true,
        defaultValue: 'exact',
        comment: 'Operator für target_level: exact, min, max, range',
      },
      { transaction }
    );

    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'target_level_max',
      {
        type: DataType.INTEGER,
        allowNull: true,
        comment: 'Max-Level für range-Operator',
      },
      { transaction }
    );

    // 3. Füge Inheritance-Modus hinzu
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'inheritance_mode',
      {
        type: DataType.ENUM('merge', 'override'),
        allowNull: true,
        defaultValue: 'merge',
        comment: 'Wie wird Parent-Template behandelt: merge oder override',
      },
      { transaction }
    );

    // 4. Füge Overrides-Feld hinzu (JSONB für nur überschriebene Teile)
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'overrides',
      {
        type: DataType.JSONB,
        allowNull: true,
        comment: 'Nur die Teile, die vom Parent-Template überschrieben werden (für effizientes Storage)',
      },
      { transaction }
    );

    // 5. Füge Schema-Version hinzu (für Migrationen)
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'schema_version',
      {
        type: DataType.STRING(10),
        allowNull: true,
        defaultValue: '1.0',
        comment: 'Schema-Version für Template-Migrationen',
      },
      { transaction }
    );

    // 6. Füge Template-Key hinzu (für eindeutige Identifikation)
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'template_key',
      {
        type: DataType.STRING(100),
        allowNull: true,
        comment: 'Eindeutiger Key pro Company+Level (z.B. "default", "management_2024")',
      },
      { transaction }
    );

    // 7. Füge is_default Flag hinzu
    await queryInterface.addColumn(
      { tableName: 'goal_agreement_templates' },
      'is_default',
      {
        type: DataType.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: 'Ist dies das Standard-Template für Company+Level?',
      },
      { transaction }
    );

    // 8. Indexe für Performance
    await queryInterface.addIndex(
      { tableName: 'goal_agreement_templates' },
      ['company_id', 'target_level', 'is_default'],
      {
        name: 'idx_templates_company_level_default',
        transaction,
      }
    );

    await queryInterface.addIndex(
      { tableName: 'goal_agreement_templates' },
      ['company_id', 'template_key'],
      {
        name: 'idx_templates_company_key',
        unique: false,
        transaction,
      }
    );

    await queryInterface.addIndex(
      { tableName: 'goal_agreement_templates' },
      ['inherits_from_company_id', 'target_level'],
      {
        name: 'idx_templates_inheritance',
        transaction,
      }
    );
  });
};

export const down: Migration = async ({
  context: { queryInterface, sequelize },
}) => {
  await sequelize.transaction(async (transaction) => {
    // Entferne Indexe
    await queryInterface.removeIndex(
      { tableName: 'goal_agreement_templates' },
      'idx_templates_company_level_default',
      { transaction }
    );

    await queryInterface.removeIndex(
      { tableName: 'goal_agreement_templates' },
      'idx_templates_company_key',
      { transaction }
    );

    await queryInterface.removeIndex(
      { tableName: 'goal_agreement_templates' },
      'idx_templates_inheritance',
      { transaction }
    );

    // Entferne Spalten
    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'inherits_from_template_id',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'inherits_from_company_id',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'target_level',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'target_level_operator',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'target_level_max',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'inheritance_mode',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'overrides',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'schema_version',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'template_key',
      { transaction }
    );

    await queryInterface.removeColumn(
      { tableName: 'goal_agreement_templates' },
      'is_default',
      { transaction }
    );
  });
};

