import type { Seed } from 'database/seed';

import { CompassRatingScale } from 'database/models/goal_agreement/compass_rating_scale';
import {
  GoalAgreementTemplate,
  RatingScaleType,
  TemplateStatus,
} from 'database/models/goal_agreement/goal_agreement_template';
import { LeadRatingScale } from 'database/models/goal_agreement/lead_rating_scale';
import { NaviRatingScale } from 'database/models/goal_agreement/navi_rating_scale';

export const up: Seed = async ({ context: { sequelize } }) => {
  const now = new Date();

  // COMPASS Rating Scales (1-10 Punkte)
  const compassScales = [
    {
      point: 1,
      rating: 'Noch Potenzial',
      description: 'Ziel wurde nicht erreicht, Lernfelder vorhanden',
      created_at: now,
      updated_at: now,
    },
    {
      point: 2,
      rating: 'In Entwicklung',
      description:
        'Erste Schritte gemacht, noch deutlicher Verbesserungsbedarf',
      created_at: now,
      updated_at: now,
    },
    {
      point: 3,
      rating: 'Auf dem Weg',
      description: 'Ansätze sichtbar, Zielerreichung bleibt aus',
      created_at: now,
      updated_at: now,
    },
    {
      point: 4,
      rating: 'Teilweise gelungen',
      description: 'Ziel zum Teil erreicht, mit Verbesserungspotenzial',
      created_at: now,
      updated_at: now,
    },
    {
      point: 5,
      rating: 'Solide Basis',
      description: 'Anforderungen grundsätzlich erfüllt, Luft nach oben',
      created_at: now,
      updated_at: now,
    },
    {
      point: 6,
      rating: 'Ordentlich',
      description: 'Ziel erreicht, in stabiler Qualität',
      created_at: now,
      updated_at: now,
    },
    {
      point: 7,
      rating: 'Gut gelungen',
      description: 'Ziel sicher erreicht, zuverlässige Umsetzung',
      created_at: now,
      updated_at: now,
    },
    {
      point: 8,
      rating: 'Sehr gut umgesetzt',
      description: 'Ziel übertroffen, engagierte Leistung',
      created_at: now,
      updated_at: now,
    },
    {
      point: 9,
      rating: 'Herausragend',
      description: 'Ziel deutlich übertroffen, sehr hoher Einsatz',
      created_at: now,
      updated_at: now,
    },
    {
      point: 10,
      rating: 'Exzellent',
      description: 'Ziel außergewöhnlich erreicht, inspirierendes Vorbild',
      created_at: now,
      updated_at: now,
    },
  ];

  try {
    await sequelize.transaction(async (transaction) => {
      await CompassRatingScale.bulkCreate(compassScales, { transaction });

      // LEAD Rating Scales (leere Tabelle, da statisch definiert)
      await LeadRatingScale.create(
        {
          created_at: now,
          updated_at: now,
        },
        { transaction }
      );

      // NAVI Rating Scales (leere Tabelle, da statisch definiert)
      await NaviRatingScale.create(
        {
          created_at: now,
          updated_at: now,
        },
        { transaction }
      );

      // Beispiel-GoalAgreementTemplates für verschiedene Firmen
      await GoalAgreementTemplate.bulkCreate(
        [
          {
            title: 'Zielvereinbarung 2026',
            year: new Date('2026-01-01'),
            start_date: new Date('2026-01-01'),
            end_date: new Date('2026-12-31'),
            development_goals: true,
            development_goals_text: 'Become better in marketing',
            rating_scale_type: RatingScaleType.COMPASS,
            company_id: 1,
            max_goals: 5,
            status: TemplateStatus.CONFIGURED,
            created_at: now,
            updated_at: now,
          },
          {
            title: 'Führungskräfteziele 2026',
            year: new Date('2026-01-01'),
            start_date: new Date('2026-01-01'),
            end_date: new Date('2026-12-31'),
            development_goals: true,
            development_goals_text: 'Learn how to manage',
            rating_scale_type: RatingScaleType.LEAD,
            company_id: 1,
            max_goals: 3,
            status: TemplateStatus.CONFIGURED,
            created_at: now,
            updated_at: now,
          },
          {
            title: 'Navi-Ziele 2026',
            year: new Date('2026-01-01'),
            start_date: new Date('2026-01-01'),
            end_date: new Date('2026-12-31'),
            development_goals: true,
            development_goals_text: 'Become better in IT',
            rating_scale_type: RatingScaleType.NAVI,
            company_id: 1,
            max_goals: 4,
            status: TemplateStatus.CONFIGURED,
            created_at: now,
            updated_at: now,
          },
        ],
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await CompassRatingScale.destroy({ where: {}, transaction });
      await LeadRatingScale.destroy({ where: {}, transaction });
      await NaviRatingScale.destroy({ where: {}, transaction });
      await GoalAgreementTemplate.destroy({ where: {}, transaction });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
