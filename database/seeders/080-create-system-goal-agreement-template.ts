import type { Seed } from 'database/seed.ts';

import {
  GoalAgreementTemplate,
  InheritanceMode,
  LevelOperator,
  RatingScaleType,
  TemplateStatus,
} from 'database/models/goal_agreement/goal_agreement_template';

export const up: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const currentYear = new Date().getFullYear();
      const startDate = new Date(`${currentYear}-01-01`);
      const endDate = new Date(`${currentYear}-12-31`);

      // 1. System-Template (Basis für alle Firmen) - Kein Level = für alle
      const systemTemplate = await GoalAgreementTemplate.findOne({
        where: {
          company_id: 1,
          template_key: 'system_default',
        },
        transaction,
      });

      if (!systemTemplate) {
        await GoalAgreementTemplate.create(
          {
            company_id: 1, // System-Company
            template_key: 'system_default',
            title: `Standard Zielvereinbarung ${currentYear}`,
            year: startDate,
            start_date: startDate,
            end_date: endDate,
            development_goals: true,
            development_goals_text: 'Entwicklungsziele für persönliches Wachstum',
            rating_scale_type: RatingScaleType.COMPASS,
            max_goals: 5,
            status: TemplateStatus.ACTIVATED,
            target_level: null, // Für alle Levels
            target_level_operator: null,
            inheritance_mode: InheritanceMode.MERGE,
            is_default: true,
            schema_version: '2.0',
          },
          { transaction }
        );
      }

      // 2. Optional: System-Template für Management-Level (Level 1)
      const managementSystemTemplate = await GoalAgreementTemplate.findOne({
        where: {
          company_id: 1,
          template_key: 'system_management',
        },
        transaction,
      });

      if (!managementSystemTemplate) {
        await GoalAgreementTemplate.create(
          {
            company_id: 1,
            template_key: 'system_management',
            title: `Management Zielvereinbarung ${currentYear}`,
            year: startDate,
            start_date: startDate,
            end_date: endDate,
            development_goals: true,
            development_goals_text: 'Führungskompetenzen und strategische Ziele',
            rating_scale_type: RatingScaleType.LEAD,
            max_goals: 7, // Management hat mehr Ziele
            status: TemplateStatus.ACTIVATED,
            target_level: 1, // Level 1 = Management
            target_level_operator: LevelOperator.EXACT,
            inheritance_mode: InheritanceMode.MERGE,
            inherits_from_company_id: 1, // Erbt von System-Default
            is_default: true,
            schema_version: '2.0',
            // Overrides: Nur was anders ist
            overrides: {
              rating_scale_type: RatingScaleType.LEAD,
              max_goals: 7,
              development_goals_text: 'Führungskompetenzen und strategische Ziele',
            },
          },
          { transaction }
        );
      }
    });
  } catch (error) {
    console.error('Error creating system goal agreement templates:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await GoalAgreementTemplate.destroy({
        where: {
          company_id: 1,
          template_key: ['system_default', 'system_management'],
        },
        transaction,
      });
    });
  } catch (error) {
    console.error('Error removing system goal agreement templates:', error);
    throw error;
  }
};

