import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        { tableName: 'companies' },
        {
          company_id: {
            type: DataType.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          name: {
            type: DataType.STRING,
            unique: true,
            validate: {
              len: {
                args: [1, 20],
                msg: 'please use the right length',
              },
            },
          },
          presentation: {
            type: DataType.STRING,
          },
          logo_url: {
            type: DataType.STRING,
            allowNull: true,
          },
          industry: {
            type: DataType.STRING,
            allowNull: true,
          },
          website_url: {
            type: DataType.STRING,
            allowNull: true,
          },
          founded_year: {
            type: DataType.INTEGER,
            allowNull: true,
          },
          headquarters: {
            type: DataType.STRING,
            allowNull: true,
          },
          social_media: {
            type: DataType.JSON, // Zum Speichern von Links zu sozialen Medien als JSON-Objekt
            allowNull: true,
          },
          mission: {
            type: DataType.TEXT,
            allowNull: true,
          },
          vision: {
            type: DataType.TEXT,
            allowNull: true,
          },
          values: {
            type: DataType.TEXT,
            allowNull: true,
          },
          culture: {
            type: DataType.TEXT,
            allowNull: true,
          },
          diversity_inclusion: {
            type: DataType.TEXT,
            allowNull: true,
          },
          revenue: {
            type: DataType.STRING, // Alternativ: DataTypes.FLOAT, falls genauer Wert benötigt wird
            allowNull: true,
          },
          number_of_employees: {
            type: DataType.INTEGER,
            allowNull: true,
          },
          locations: {
            type: DataType.JSON, // Zum Speichern einer Liste von Standorten als JSON-Objekt
            allowNull: true,
          },
          career_page_url: {
            type: DataType.STRING,
            allowNull: true,
          },
          employee_reviews: {
            type: DataType.JSON, // Zum Speichern von Mitarbeiterbewertungen als JSON-Objekt
            allowNull: true,
          },
          glassdoor_rating: {
            type: DataType.FLOAT,
            allowNull: true,
          },
          indeed_rating: {
            type: DataType.FLOAT,
            allowNull: true,
          },
          key_projects: {
            type: DataType.JSON, // Zum Speichern einer Liste von wichtigen Projekten als JSON-Objekt
            allowNull: true,
          },
          products_services: {
            type: DataType.JSON, // Zum Speichern einer Liste von Produkten und Dienstleistungen als JSON-Objekt
            allowNull: true,
          },
          awards: {
            type: DataType.JSON, // Zum Speichern einer Liste von Auszeichnungen als JSON-Objekt
            allowNull: true,
          },
          csr_initiatives: {
            type: DataType.JSON, // Zum Speichern von CSR-Initiativen als JSON-Objekt
            allowNull: true,
          },
          sustainability_practices: {
            type: DataType.JSON, // Zum Speichern von Nachhaltigkeitspraktiken als JSON-Objekt
            allowNull: true,
          },
          community_involvement: {
            type: DataType.JSON, // Zum Speichern von Engagement in der Gemeinschaft als JSON-Objekt
            allowNull: true,
          },
          media_mentions: {
            type: DataType.JSON, // Zum Speichern von Medienberichten als JSON-Objekt
            allowNull: true,
          },
          brand_reputation: {
            type: DataType.FLOAT,
            allowNull: true,
          },
          market_position: {
            type: DataType.TEXT,
            allowNull: true,
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );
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
      await queryInterface.dropTable(
        { tableName: 'companies' },
        { transaction, cascade: true }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
