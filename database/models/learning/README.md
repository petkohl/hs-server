# 📚 Learning Management System - Datenmodelle

## Übersicht

Dieses Modul verwaltet Schulungen, Trainings und Weiterbildungsmaßnahmen.

## Datenmodelle

### 1. **Trainer** (`trainer.ts`)
Verwaltet interne und externe Trainer.

**Wichtige Felder:**
- `user_id`: NULL = externer Trainer, sonst Referenz auf `users`
- `is_external`: Boolean Flag
- `company`: Firma bei externen Trainern
- `expertise`: JSON Array mit Spezialisierungen
- `hourly_rate`: Stundensatz

### 2. **LearningSkill** (`skill.ts`)
**WICHTIG**: Umbenannt von `Skill` zu `LearningSkill` um Konflikte mit dem bestehenden `Skill` Model im `profile/` Ordner zu vermeiden.

Fähigkeiten/Kompetenzen die durch Kurse vermittelt werden.

**Wichtige Felder:**
- `name` / `name_en`: Zweisprachig
- `category`: z.B. "Technical", "Soft Skills", "Leadership"
- `level`: beginner | intermediate | advanced | expert

### 3. **Course** (`course.ts`)
Kurse/Schulungen.

**Wichtige Felder:**
- `course_code`: z.B. "LEAD-101"
- `is_internal`: Nur für Mitarbeiter vs. öffentlich
- `is_mandatory`: Pflichtschulung
- `max_participants`: Standard-Teilnehmerzahl
- `duration_hours`: Gesamtdauer

### 4. **Session** (`session.ts`)
Konkrete Termine/Durchführungen eines Kurses.

**Wichtige Felder:**
- `course_id`: Referenz auf Course
- `trainer_id`: Referenz auf Trainer
- `session_date_start` / `session_date_end`: Zeitraum
- `location_type`: onsite | online | hybrid
- `status`: planned | confirmed | ongoing | completed | cancelled
- `current_participants`: Aktuell angemeldet

### 5. **Registration** (`registration.ts`)
Anmeldungen von Personen zu Sessions (N:M Verbindungstabelle).

**Wichtige Felder:**
- `session_id`: Referenz auf Session
- `user_id`: Referenz auf User
- `status`: registered | waitlist | confirmed | attended | cancelled | no_show
- `attendance_confirmed`: Teilnahme bestätigt
- `completion_status`: not_started | in_progress | completed | failed
- `certificate_issued`: Zertifikat ausgestellt
- `registered_by_user_id`: Wer hat angemeldet (HR, Manager, Self)

### 6. **CourseSkill** (`course_skill.ts`)
Verbindungstabelle Course ↔ LearningSkill (N:M).

**Wichtige Felder:**
- `course_id`: Referenz auf Course
- `skill_id`: Referenz auf LearningSkill
- `proficiency_level`: Welches Level wird erreicht
- `is_primary`: Haupt-Lernziel des Kurses

### 7. **CourseBookmark** (`course_bookmark.ts`)
Vorgemerkte Kurse (N:M zwischen Course und User).

**Wichtige Felder:**
- `course_id`: Referenz auf Course
- `user_id`: Referenz auf User
- `notes`: Notizen des Users

### 8. **CourseManager** (`course_manager.ts`)
Kurs-Manager / Event Manager (N:M zwischen Course und User).

**Wichtige Felder:**
- `course_id`: Referenz auf Course
- `user_id`: Referenz auf User (HR)
- `role`: 'owner' | 'co_manager'
- `can_edit_sessions`: Darf Sessions bearbeiten
- `can_manage_participants`: Darf Teilnehmer verwalten
- `can_add_managers`: Darf weitere Manager hinzufügen

## Beziehungen

```
User (bestehendes Model)
  ↓ 1:1 (optional)          ↓ N:M (CourseManager)
Trainer                   Course ← 1:N ─ User (created_by)
  ↓ 1:N                     ↓ N:M (CourseBookmark)
Session ← N:1 ─────────── Course                 ↓
  ↓ N:M (Registration)      ↓ N:M (CourseSkill)  User
User                    LearningSkill
```

### Detaillierte Beziehungen:

1. **Trainer → Session** (1:N)
   - Ein Trainer kann mehrere Sessions leiten
   
2. **Trainer ↔ User** (1:1, optional)
   - Interne Trainer haben einen `user_id`
   - Externe Trainer haben `user_id = NULL`

3. **Course → Session** (1:N)
   - Ein Kurs kann mehrere Sessions haben (Wiederholungen)

4. **Course ↔ LearningSkill** (N:M über CourseSkill)
   - Ein Kurs vermittelt mehrere Lernziele
   - Ein Lernziel kann in mehreren Kursen vorkommen

5. **Session ↔ User** (N:M über Registration)
   - Viele Personen können an einer Session teilnehmen
   - Eine Person kann an vielen Sessions teilnehmen

## Verwendung

### Models importieren

```typescript
import { Trainer, Course, Session, Registration, LearningSkill, CourseSkill } from './models/learning';
```

### Associations

Die Beziehungen zwischen Models werden über **sequelize-typescript Decorators** direkt in den Model-Dateien definiert:

- `@BelongsTo` - N:1 Beziehung
- `@HasMany` - 1:N Beziehung
- `@BelongsToMany` - N:M Beziehung
- `@ForeignKey` - Fremdschlüssel

Die Models müssen in der Sequelize-Instanz registriert werden.

## Migrations

Migrations müssen noch erstellt werden für:
1. `trainers` Tabelle
2. `learning_skills` Tabelle
3. `courses` Tabelle
4. `sessions` Tabelle
5. `registrations` Tabelle
6. `course_skills` Tabelle

## Features

### Trainer-Verwaltung
- ✅ Interne und externe Trainer
- ✅ Expertise-Tracking
- ✅ Stundensatz-Verwaltung

### Kurs-Verwaltung
- ✅ Mehrsprachige Titel/Beschreibungen
- ✅ Kurscodes (LEAD-101, etc.)
- ✅ Kategorisierung und Level
- ✅ Pflichtschulungen

### Session-Verwaltung
- ✅ Online/Onsite/Hybrid Support
- ✅ Teilnehmermanagement
- ✅ Status-Tracking
- ✅ Meeting-Links für Online-Sessions

### Teilnehmer-Management
- ✅ Registrierung und Warteliste
- ✅ Anwesenheits-Tracking
- ✅ Zertifikats-Management
- ✅ Completion Status
- ✅ Self-Service und HR-Anmeldung

### Lernziel-Tracking
- ✅ Lernziele pro Kurs definieren
- ✅ Proficiency Levels
- ✅ Haupt-Lernziele markieren

## Nächste Schritte

1. ✅ Models erstellt
2. ⏳ Migrations erstellen
3. ⏳ Seeders erstellen
4. ⏳ Controllers/Routes definieren
5. ⏳ Frontend-Integration

