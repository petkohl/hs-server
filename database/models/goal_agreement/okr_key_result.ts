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
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from '../user';
import { OKRObjective } from './okr_objective';

export enum OKRKeyResultType {
  BOOLEAN = 'BOOLEAN', // Ja/Nein (z.B. "Feature X implementiert")
  COUNT = 'COUNT', // Anzahl (z.B. "App-Abstürze auf <0,5% der Sessions")
  PERCENTAGE = 'PERCENTAGE', // Prozentsatz (z.B. "CPU-Auslastung um 20% reduzieren")
  TIME = 'TIME', // Zeit (z.B. "API-Response <200ms")
}

export enum OKRKeyResultStatus {
  APPROVED = 'APPROVED',
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  NEEDS_REVISION = 'NEEDS_REVISION',
}

@Table({
  modelName: 'OKRKeyResult',
  tableName: 'okr_key_results',
  schema: 'public',
  name: {
    singular: 'okr_key_result',
    plural: 'okr_key_results',
  },
})
export class OKRKeyResult extends Model<
  InferAttributes<OKRKeyResult>,
  InferCreationAttributes<OKRKeyResult>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare key_result_id: CreationOptional<number>;

  @ForeignKey(() => OKRObjective)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare objective_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment:
      'User who is responsible for this key result (null means objective owner)',
  })
  declare responsible_user_id?: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment:
      'Messbare, quantitative Beschreibung (z.B. "CPU-Auslastung um 20% reduzieren")',
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Detaillierte Beschreibung des Key Results',
  })
  declare description?: string;

  @Column({
    type: DataType.ENUM(...Object.values(OKRKeyResultType)),
    allowNull: false,
    defaultValue: OKRKeyResultType.COUNT,
  })
  declare measurement_type: OKRKeyResultType;

  @Column({
    type: DataType.FLOAT,
    allowNull: false,
    comment: 'Zielwert für das Key Result',
  })
  declare target_value: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    defaultValue: 0,
    comment: 'Ausgangswert des Key Results (Start)',
  })
  declare initial_value?: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    defaultValue: 0,
    comment: 'Aktueller Wert des Key Results',
  })
  declare current_value?: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment:
      'Berechneter Progress Score (0-1) basierend auf current_value vs target_value',
  })
  declare progress_score?: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Einheit der Messung (z.B. "%", "ms", "Sessions", "Features")',
  })
  declare measurement_unit?: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: 'Reihenfolge der Key Results innerhalb des Objectives',
  })
  declare order_index: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Ist das Key Result ein Stretch-Goal?',
  })
  declare is_stretch_goal: boolean;

  @Column({
    type: DataType.ENUM(...Object.values(OKRKeyResultStatus)),
    allowNull: false,
    defaultValue: OKRKeyResultStatus.DRAFT,
    comment: 'Status des Key Results',
  })
  declare status: OKRKeyResultStatus;

  @Column({
    type: DataType.ENUM('PENDING', 'APPROVED', 'NEEDS_REVISION'),
    allowNull: false,
    defaultValue: 'PENDING',
    comment: 'Genehmigungsstatus des Key Results',
  })
  declare approval_status: 'PENDING' | 'APPROVED' | 'NEEDS_REVISION';

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Benutzer, der das Key Result erstellt hat',
  })
  declare created_by_user_id?: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Benutzer, der das Key Result genehmigt hat',
  })
  declare approved_by_user_id?: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Wann das Key Result genehmigt wurde',
  })
  declare approved_at?: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Grund für die Ablehnung',
  })
  declare rejection_reason?: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Datum der letzten Aktualisierung des Werts',
  })
  declare last_updated_at?: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Rating vom Objective-Owner (1-5)',
  })
  declare objective_owner_rating?: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Kommentar zur Bewertung vom Objective-Owner',
  })
  declare objective_owner_rating_comment?: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Zeitpunkt der Bewertung durch den Objective-Owner',
  })
  declare objective_owner_rated_at?: Date;

  @Column({ type: DataType.DATE })
  declare created_at: CreationOptional<Date>;

  @Column({ type: DataType.DATE })
  declare updated_at: CreationOptional<Date>;

  // Relationships
  @BelongsTo(() => OKRObjective)
  declare objective: NonAttribute<OKRObjective>;

  @BelongsTo(() => User, {
    foreignKey: 'responsible_user_id',
    as: 'responsibleUser',
  })
  declare responsibleUser?: NonAttribute<User>;

  @BelongsTo(() => User, {
    foreignKey: 'created_by_user_id',
    as: 'createdBy',
  })
  declare createdBy?: NonAttribute<User>;

  @BelongsTo(() => User, {
    foreignKey: 'approved_by_user_id',
    as: 'approvedBy',
  })
  declare approvedBy?: NonAttribute<User>;

  /**
   * Berechnet den Progress Score basierend auf current_value vs target_value
   * @param currentValue Aktueller Wert (optional, verwendet this.current_value wenn nicht angegeben)
   * @returns Progress Score (0-1)
   */
  calculateProgressScore(currentValue?: number): number {
    const current =
      currentValue !== undefined ? currentValue : this.current_value || 0;
    const target = this.target_value;
    const initial = this.initial_value || 0;

    // Für verschiedene Messarten unterschiedliche Berechnungen
    switch (this.measurement_type) {
      case OKRKeyResultType.BOOLEAN:
        // Für Ja/Nein: 1 wenn erreicht, 0 wenn nicht
        return current >= target ? 1 : 0;

      case OKRKeyResultType.COUNT:
      case OKRKeyResultType.PERCENTAGE:
        // Für Anzahlen und Prozente: (aktuell - initial) / (ziel - initial)
        // Beispiel: initial=1, target=3, current=1 → (1-1)/(3-1) = 0/2 = 0%
        // Beispiel: initial=1, target=3, current=3 → (3-1)/(3-1) = 2/2 = 100%
        const range = target - initial;
        if (range === 0) {
          return current >= target ? 1 : 0;
        }
        const progress = (current - initial) / range;
        return Math.max(0, Math.min(progress, 1)); // Clamp between 0 and 1

      case OKRKeyResultType.TIME:
        // Für Zeit: umgekehrte Berechnung (weniger ist besser)
        // z.B. initial=300ms, Ziel=200ms, aktuell=250ms
        // progress = (300 - 250) / (300 - 200) = 50 / 100 = 50%
        const timeRange = initial - target;
        if (timeRange === 0) {
          return current <= target ? 1 : 0;
        }
        const timeProgress = (initial - current) / timeRange;
        return Math.max(0, Math.min(timeProgress, 1));

      default:
        const defaultRange = target - initial;
        if (defaultRange === 0) {
          return current >= target ? 1 : 0;
        }
        return Math.max(0, Math.min((current - initial) / defaultRange, 1));
    }
  }

  /**
   * Aktualisiert den aktuellen Wert und berechnet den Progress Score
   * @param currentValue Neuer aktueller Wert
   * @param updateParentObjective Ob das übergeordnete Objective aktualisiert werden soll
   */
  async updateProgress(
    currentValue: number,
    updateParentObjective: boolean = true
  ): Promise<void> {
    const progressScore = this.calculateProgressScore(currentValue);

    await this.update({
      current_value: currentValue,
      progress_score: progressScore,
      last_updated_at: new Date(),
    });

    // Aktualisiere auch das übergeordnete Objective
    if (updateParentObjective) {
      const objective = await OKRObjective.findByPk(this.objective_id);
      if (objective) {
        await objective.calculateObjectiveScore();
      }
    }
  }

  /**
   * Gibt eine Beschreibung des Key Result Fortschritts zurück
   * @param score Progress Score (0-1)
   * @returns Beschreibung des Fortschritts
   */
  static getProgressDescription(score: number): string {
    if (score >= 1.0) return 'Vollständig erreicht oder übertroffen';
    if (score >= 0.9) return 'Fast vollständig erreicht';
    if (score >= 0.8) return 'Sehr guter Fortschritt';
    if (score >= 0.7) return 'Guter Fortschritt (Stretch-Goal Erfolg)';
    if (score >= 0.6) return 'Satisfactory Fortschritt';
    if (score >= 0.4) return 'Teilweise erreicht';
    if (score >= 0.2) return 'Minimaler Fortschritt';
    return 'Nicht erreicht';
  }

  /**
   * Prüft ob das Key Result als erfolgreich gilt
   * @param score Progress Score (0-1)
   * @param isStretchGoal Ob es ein Stretch-Goal ist
   * @returns True wenn erfolgreich
   */
  static isKeyResultSuccessful(
    score: number,
    isStretchGoal: boolean = false
  ): boolean {
    if (isStretchGoal) {
      return score >= 0.7; // 70% für Stretch-Goals
    }
    return score >= 0.8; // 80% für normale Goals
  }

  /**
   * Formatiert den Wert für die Anzeige
   * @param value Der Wert
   * @param unit Die Einheit
   * @param measurementType Der Messungstyp
   * @returns Formatierter String
   */
  static formatValue(
    value: number,
    unit?: string,
    measurementType?: OKRKeyResultType
  ): string {
    let formattedValue = value.toString();

    switch (measurementType) {
      case OKRKeyResultType.PERCENTAGE:
        formattedValue = `${value}%`;
        break;
      case OKRKeyResultType.TIME:
        formattedValue = `${value}ms`;
        break;
      default:
        if (unit) {
          formattedValue = `${value} ${unit}`;
        }
    }

    return formattedValue;
  }
}
