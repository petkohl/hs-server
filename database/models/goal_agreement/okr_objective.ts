import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';

import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { OKRInvitation } from './okr_invitation';
import { OKRKeyResult } from './okr_key_result';
import { UserInstance } from './user_instance';

export enum OKRObjectiveStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  DRAFT = 'DRAFT',
}

@Table({
  modelName: 'OKRObjective',
  tableName: 'okr_objectives',
  schema: 'public',
  name: {
    singular: 'okr_objective',
    plural: 'okr_objectives',
  },
})
export class OKRObjective extends Model<
  InferAttributes<OKRObjective>,
  InferCreationAttributes<OKRObjective>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare objective_id: CreationOptional<number>;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_id: number;

  @ForeignKey(() => UserInstance)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare user_instance_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment:
      'Qualitatives, motivierendes Ziel (z.B. "Unsere App wird stabiler und performanter")',
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Detaillierte Beschreibung des Objectives',
  })
  declare description?: string;

  @Column({
    type: DataType.ENUM(...Object.values(OKRObjectiveStatus)),
    allowNull: false,
    defaultValue: OKRObjectiveStatus.DRAFT,
  })
  declare status: OKRObjectiveStatus;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: 'Reihenfolge der Objectives',
  })
  declare order_index: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'Berechneter Score basierend auf Key Results (0-1)',
  })
  declare objective_score?: number;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Array of company objective IDs that this OKR contributes to',
  })
  declare company_objective_ids?: string[];

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Datum der letzten Aktualisierung',
  })
  declare last_updated_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => User)
  declare user: NonAttribute<User>;

  @BelongsTo(() => UserInstance)
  declare user_instance: NonAttribute<UserInstance>;

  @HasMany(() => OKRKeyResult, 'objective_id')
  declare key_results: NonAttribute<OKRKeyResult[]>;

  @HasMany(() => OKRInvitation, 'objective_id')
  declare invitations: NonAttribute<OKRInvitation[]>;

  /**
   * Berechnet den Objective Score basierend auf den Key Results
   * @returns Objective Score (0-1) oder null wenn keine Key Results vorhanden
   */
  async calculateObjectiveScore(): Promise<null | number> {
    const keyResults = await OKRKeyResult.findAll({
      where: { objective_id: this.objective_id },
    });

    if (keyResults.length === 0) {
      return null;
    }

    // Berechne Durchschnitt aller Key Result Scores
    const totalScore = keyResults.reduce((sum, kr) => {
      return sum + (kr.progress_score || 0);
    }, 0);

    const averageScore = totalScore / keyResults.length;

    // Speichere den berechneten Score
    await this.update({
      objective_score: averageScore,
      last_updated_at: new Date(),
    });

    return averageScore;
  }

  /**
   * Gibt eine Beschreibung des Objective Scores zurück
   * @param score Objective Score (0-1)
   * @returns Beschreibung des Erfolgs
   */
  static getObjectiveScoreDescription(score: number): string {
    if (score >= 0.9) return 'Exzellent - Ziel deutlich übertroffen';
    if (score >= 0.8) return 'Sehr erfolgreich - Ziel übertroffen';
    if (score >= 0.7) return 'Erfolgreich - Ziel erreicht (Stretch-Goal)';
    if (score >= 0.6) return 'Gut - Ziel größtenteils erreicht';
    if (score >= 0.4) return 'Akzeptabel - Teilweise erreicht';
    if (score >= 0.2) return 'Schwach - Minimal erreicht';
    return 'Unzureichend - Ziel nicht erreicht';
  }

  /**
   * Prüft ob das Objective als erfolgreich gilt (Stretch-Goal Logik)
   * @param score Objective Score (0-1)
   * @returns True wenn erfolgreich (70%+ für Stretch-Goals)
   */
  static isObjectiveSuccessful(score: number): boolean {
    return score >= 0.7; // 70% als Erfolg für Stretch-Goals
  }

  /**
   * Aktualisiert alle Objective Scores für einen User Instance
   * @param userInstanceId User Instance ID
   */
  static async updateAllObjectiveScores(userInstanceId: number): Promise<void> {
    const objectives = await OKRObjective.findAll({
      where: { user_instance_id: userInstanceId },
    });

    for (const objective of objectives) {
      await objective.calculateObjectiveScore();
    }
  }
}
