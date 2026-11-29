import { GoalAgreementTemplate, InheritanceMode, LevelOperator } from 'database/models/goal_agreement/goal_agreement_template';
import { Op } from 'sequelize';

export interface ResolvedTemplate {
  template_id: number;
  company_id: number;
  title: string;
  year: Date;
  start_date: Date;
  end_date: Date;
  development_goals: boolean;
  development_goals_text: string | null;
  rating_scale_type: string;
  max_goals: number;
  status: string;
  // Resolved metadata
  source: {
    systemTemplateId?: number;
    companyTemplateId?: number;
    userLevel?: number;
    mergedAt: Date;
  };
}

/**
 * Service für Template-Resolution mit Inheritance und Level-Support
 */
export class GoalAgreementTemplateResolutionService {
  /**
   * Löst Template auf für einen User basierend auf Company + Level
   * Hierarchie: System-Template → Company-Template → Level-Template
   */
  static async resolveTemplateForUser(
    companyId: number,
    userLevel: number
  ): Promise<ResolvedTemplate | null> {
    // 1. Versuche Level-spezifisches Company-Template zu finden
    const levelTemplate = await this.findLevelTemplate(companyId, userLevel);
    
    // 2. Versuche allgemeines Company-Template (ohne Level)
    const companyTemplate = await this.findCompanyTemplate(companyId, userLevel);
    
    // 3. Hole System-Template als Basis (company_id = 1, kein Level)
    const systemTemplate = await this.findSystemTemplate(userLevel);
    
    // 4. Merge: System → Company → Level
    const resolved = this.mergeTemplates(
      systemTemplate,
      companyTemplate,
      levelTemplate,
      userLevel
    );
    
    return resolved;
  }
  
  /**
   * Findet Level-spezifisches Template für eine Company
   */
  private static async findLevelTemplate(
    companyId: number,
    userLevel: number
  ): Promise<GoalAgreementTemplate | null> {
    const templates = await GoalAgreementTemplate.findAll({
      where: {
        company_id: companyId,
        is_default: true,
        status: 'ACTIVATED',
        target_level: { [Op.not]: null },
        [Op.or]: [
          // Exact match
          {
            target_level: userLevel,
            target_level_operator: LevelOperator.EXACT,
          },
          // Min (userLevel >= target_level)
          {
            target_level: { [Op.lte]: userLevel },
            target_level_operator: LevelOperator.MIN,
          },
          // Max (userLevel <= target_level)
          {
            target_level: { [Op.gte]: userLevel },
            target_level_operator: LevelOperator.MAX,
          },
          // Range (target_level <= userLevel <= target_level_max)
          {
            target_level: { [Op.lte]: userLevel },
            target_level_max: { [Op.gte]: userLevel },
            target_level_operator: LevelOperator.RANGE,
          },
        ],
      },
      order: [
        // Priorisiere: Exact > Min/Max > Range
        ['target_level_operator', 'ASC'],
        ['target_level', 'DESC'], // Höhere Levels zuerst
      ],
      limit: 1,
    });
    
    return templates[0] || null;
  }
  
  /**
   * Findet allgemeines Company-Template (ohne Level)
   */
  private static async findCompanyTemplate(
    companyId: number,
    userLevel: number
  ): Promise<GoalAgreementTemplate | null> {
    if (companyId === 1) {
      return null; // System hat kein Parent
    }
    
    return await GoalAgreementTemplate.findOne({
      where: {
        company_id: companyId,
        is_default: true,
        status: 'ACTIVATED',
        target_level: null, // Kein Level = für alle Levels
      },
    });
  }
  
  /**
   * Findet System-Template (company_id = 1)
   */
  private static async findSystemTemplate(
    userLevel: number
  ): Promise<GoalAgreementTemplate | null> {
    // Versuche Level-spezifisches System-Template
    const levelSystemTemplate = await GoalAgreementTemplate.findOne({
      where: {
        company_id: 1,
        is_default: true,
        status: 'ACTIVATED',
        target_level: userLevel,
        target_level_operator: LevelOperator.EXACT,
      },
    });
    
    if (levelSystemTemplate) {
      return levelSystemTemplate;
    }
    
    // Fallback: Allgemeines System-Template
    return await GoalAgreementTemplate.findOne({
      where: {
        company_id: 1,
        is_default: true,
        status: 'ACTIVATED',
        target_level: null,
        template_key: 'system_default',
      },
    });
  }
  
  /**
   * Merged Templates in Hierarchie: System → Company → Level
   */
  private static mergeTemplates(
    systemTemplate: GoalAgreementTemplate | null,
    companyTemplate: GoalAgreementTemplate | null,
    levelTemplate: GoalAgreementTemplate | null,
    userLevel: number
  ): ResolvedTemplate | null {
    // Basis: System-Template
    if (!systemTemplate) {
      return null; // Kein System-Template = kein Fallback
    }
    
    let resolved: Partial<ResolvedTemplate> = {
      ...systemTemplate.toJSON(),
      source: {
        systemTemplateId: systemTemplate.template_id,
        userLevel,
        mergedAt: new Date(),
      },
    };
    
    // 1. Merge Company-Template (wenn kein Level-Template vorhanden)
    if (companyTemplate && !levelTemplate) {
      resolved = this.applyTemplateOverride(resolved, companyTemplate, 'company');
    }
    
    // 2. Merge Level-Template (höchste Priorität - überschreibt Company-Template)
    if (levelTemplate) {
      resolved = this.applyTemplateOverride(resolved, levelTemplate, 'level');
    }
    
    return resolved as ResolvedTemplate;
  }
  
  /**
   * Wendet Template-Override an basierend auf Inheritance-Mode
   */
  private static applyTemplateOverride(
    base: Partial<ResolvedTemplate>,
    override: GoalAgreementTemplate,
    source: 'company' | 'level'
  ): Partial<ResolvedTemplate> {
    const mode = override.inheritance_mode || InheritanceMode.MERGE;
    
    if (mode === InheritanceMode.OVERRIDE) {
      // Vollständige Überschreibung
      return {
        ...override.toJSON(),
        source: {
          ...base.source!,
          [source === 'company' ? 'companyTemplateId' : 'levelTemplateId']: override.template_id,
        },
      };
    }
    
    // MERGE-Modus: Nur überschriebene Felder
    const overrides = override.overrides || {};
    
    // Deep merge
    const merged = { ...base };
    
    // Überschreibe Felder die in overrides stehen
    if (overrides.title !== undefined) merged.title = overrides.title;
    if (overrides.year !== undefined) merged.year = overrides.year;
    if (overrides.start_date !== undefined) merged.start_date = overrides.start_date;
    if (overrides.end_date !== undefined) merged.end_date = overrides.end_date;
    if (overrides.development_goals !== undefined) merged.development_goals = overrides.development_goals;
    if (overrides.development_goals_text !== undefined) merged.development_goals_text = overrides.development_goals_text;
    if (overrides.rating_scale_type !== undefined) merged.rating_scale_type = overrides.rating_scale_type;
    if (overrides.max_goals !== undefined) merged.max_goals = overrides.max_goals;
    
    // Update source
    merged.source = {
      ...base.source!,
      [source === 'company' ? 'companyTemplateId' : 'levelTemplateId']: override.template_id,
    };
    
    return merged;
  }
  
  /**
   * Prüft ob User-Level zum Template passt
   */
  static matchesLevel(
    template: GoalAgreementTemplate,
    userLevel: number
  ): boolean {
    if (!template.target_level) {
      return true; // Kein Level = für alle
    }
    
    const operator = template.target_level_operator || LevelOperator.EXACT;
    
    switch (operator) {
      case LevelOperator.EXACT:
        return template.target_level === userLevel;
      
      case LevelOperator.MIN:
        return userLevel >= template.target_level;
      
      case LevelOperator.MAX:
        return userLevel <= template.target_level;
      
      case LevelOperator.RANGE:
        if (!template.target_level_max) {
          return false;
        }
        return userLevel >= template.target_level && userLevel <= template.target_level_max;
      
      default:
        return false;
    }
  }
}

