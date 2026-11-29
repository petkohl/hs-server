import type { Seed } from '../seed.ts';

export const up: Seed = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
  // Global company objectives for 2025 (company_id = 0 means global for all companies)
  const globalObjectives2025 = [
    {
      company_id: 0, // Global objective for all companies
      year: 2025,
      category: 'Entwicklung/F&E',
      title: 'Entwicklungszyklen optimieren',
      description: 'Entwicklungszyklen um 20% bis 2026 reduzieren und nachhaltige Technologien fördern',
      targets: JSON.stringify([
        'Entwicklungszyklen -20% bis 2026',
        '≥30% Budget für nachhaltige Technologien',
        '2 neue Produkte/Jahr'
      ]),
      timeframe: '2026',
      is_active: true,
      sort_order: 1,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      company_id: 0, // Global objective for all companies
      year: 2025,
      category: 'Finanzen',
      title: 'Finanzielle Performance steigern',
      description: 'EBITDA-Marge und Working Capital optimieren sowie ESG-konforme Finanzierungen fördern',
      targets: JSON.stringify([
        'EBITDA-Marge +2% p.a.',
        'Working Capital -10%',
        '≥50% neue Finanzierungen ESG-konform'
      ]),
      timeframe: 'Jährlich',
      is_active: true,
      sort_order: 2,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      company_id: 0, // Global objective for all companies
      year: 2025,
      category: 'HR/People & Culture',
      title: 'Mitarbeiterengagement und Diversität',
      description: 'Fluktuation reduzieren und Führungskräfte entwickeln sowie Diversität fördern',
      targets: JSON.stringify([
        'Fluktuation <7%',
        '80% Führungskräfte mit Coaching',
        'Frauenanteil Führung 35% bis 2027',
        '100% Entwicklungspläne'
      ]),
      timeframe: '2027',
      is_active: true,
      sort_order: 3,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      company_id: 0, // Global objective for all companies
      year: 2025,
      category: 'Vertrieb/Sales',
      title: 'Vertriebsperformance steigern',
      description: 'Umsatzwachstum und Kundenzufriedenheit verbessern sowie Digitalvertrieb ausbauen',
      targets: JSON.stringify([
        'Umsatz +10% p.a. in Top-3-Märkten',
        'NPS >70',
        '40% Digitalvertrieb bis 2026'
      ]),
      timeframe: '2026',
      is_active: true,
      sort_order: 4,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      company_id: 0, // Global objective for all companies
      year: 2025,
      category: 'Compliance & Governance',
      title: 'Compliance und Governance stärken',
      description: 'Vollständige Compliance und Whistleblower-System implementieren',
      targets: JSON.stringify([
        '100% Mitarbeiterschulungen',
        'Whistleblower-System aktiv',
        '0 Verstöße Kartell/Anti-Korruption/DSGVO'
      ]),
      timeframe: 'Kontinuierlich',
      is_active: true,
      sort_order: 5,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      company_id: 0, // Global objective for all companies
      year: 2025,
      category: 'IT & Digitalisierung',
      title: 'Digitale Transformation vorantreiben',
      description: 'Cloud-Migration und Systemverfügbarkeit optimieren sowie Self-Service-Analytics einführen',
      targets: JSON.stringify([
        '80% Cloud-Migration bis 2027',
        '99,9% Systemverfügbarkeit',
        'Self-Service-Analytics für alle Fachbereiche'
      ]),
      timeframe: '2027',
      is_active: true,
      sort_order: 6,
      created_at: new Date(),
      updated_at: new Date(),
    },
  ];

      await queryInterface.bulkInsert('company_objectives', globalObjectives2025, {});
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete('company_objectives', {
        company_id: 0, // Delete global objectives
        year: 2025,
      }, {});
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
