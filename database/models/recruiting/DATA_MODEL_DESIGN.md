# Job Application Like/Match System - Datenmodell Design

## Übersicht

Dieses System ermöglicht es Mitarbeitern, Stellenausschreibungen zu "liken" (mit Herz-Icon) und einen Motivations-Text zu schreiben. HR kann dann Kandidaten ebenfalls "liken". Wenn beide sich liken, entsteht ein "Match" und der Interview-Prozess kann starten.

## Datenmodell

### 1. `job_applications` - Mitarbeiter-Bewerbungen/Likes

**Zweck:** Speichert wenn ein Mitarbeiter eine Stelle "liked" hat

**Felder:**
- `job_application_id` (PK, INTEGER, AUTO_INCREMENT)
- `job_posting_id` (FK → job_postings.job_posting_id, NOT NULL)
- `user_id` (FK → users.user_id, NOT NULL) - Der Mitarbeiter der liked
- `motivation_text` (TEXT, NULLABLE) - Warum interessiert sich der Mitarbeiter
- `status` (ENUM: 'liked', 'withdrawn', NOT NULL, DEFAULT 'liked')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Constraints:**
- UNIQUE(job_posting_id, user_id) - Ein Mitarbeiter kann eine Stelle nur einmal liken
- Index auf job_posting_id für schnelle Abfragen
- Index auf user_id für schnelle Abfragen

**Status-Werte:**
- `liked`: Mitarbeiter hat die Stelle geliked (Standard)
- `withdrawn`: Mitarbeiter hat das Like zurückgezogen

### 2. `job_application_likes` - HR Likes auf Bewerbungen

**Zweck:** Speichert wenn HR einen Kandidaten liked

**Felder:**
- `like_id` (PK, INTEGER, AUTO_INCREMENT)
- `job_application_id` (FK → job_applications.job_application_id, NOT NULL)
- `hr_user_id` (FK → users.user_id, NOT NULL) - HR Mitarbeiter der liked
- `created_at` (TIMESTAMP)

**Constraints:**
- UNIQUE(job_application_id, hr_user_id) - Ein HR kann eine Bewerbung nur einmal liken
- Index auf job_application_id für schnelle Abfragen
- Index auf hr_user_id für schnelle Abfragen

**Logik:**
- Wenn HR einen Kandidaten liked, wird automatisch geprüft ob bereits ein Match existiert
- Wenn nicht, wird ein Match erstellt (siehe `job_application_matches`)

### 3. `job_application_matches` - Matches zwischen Mitarbeiter und HR

**Zweck:** Speichert wenn beide sich geliked haben (Match)

**Felder:**
- `match_id` (PK, INTEGER, AUTO_INCREMENT)
- `job_application_id` (FK → job_applications.job_application_id, NOT NULL, UNIQUE)
- `matched_at` (TIMESTAMP, NOT NULL) - Wann das Match entstanden ist
- `status` (ENUM: 'matched', 'interview_scheduled', 'interview_completed', 'rejected', 'accepted', NOT NULL, DEFAULT 'matched')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Constraints:**
- UNIQUE(job_application_id) - Ein Match pro Bewerbung
- Index auf status für Filterung

**Status-Werte:**
- `matched`: Match erstellt, noch keine weiteren Schritte
- `interview_scheduled`: Interview wurde geplant
- `interview_completed`: Interview wurde durchgeführt
- `rejected`: Kandidat wurde abgelehnt
- `accepted`: Kandidat wurde angenommen

**Logik:**
- Wird automatisch erstellt wenn:
  1. Mitarbeiter liked eine Stelle (job_application erstellt)
  2. HR liked den Kandidaten (job_application_like erstellt)
  3. System prüft: Gibt es bereits ein Like von HR? → Match erstellen

### 4. `job_interviews` - Interview-Prozess

**Zweck:** Verwaltet Interviews nach einem Match

**Felder:**
- `interview_id` (PK, INTEGER, AUTO_INCREMENT)
- `match_id` (FK → job_application_matches.match_id, NOT NULL)
- `scheduled_at` (TIMESTAMP, NOT NULL) - Geplantes Datum/Zeit
- `location` (VARCHAR(255), NULLABLE) - Ort des Interviews
- `interview_type` (ENUM: 'phone', 'video', 'in_person', NOT NULL, DEFAULT 'in_person')
- `status` (ENUM: 'scheduled', 'completed', 'cancelled', 'rescheduled', NOT NULL, DEFAULT 'scheduled')
- `notes` (TEXT, NULLABLE) - Notizen zum Interview
- `created_by` (FK → users.user_id, NULLABLE) - Wer hat das Interview erstellt
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Constraints:**
- Index auf match_id für schnelle Abfragen
- Index auf scheduled_at für Kalender-Ansichten
- Index auf status für Filterung

**Status-Werte:**
- `scheduled`: Interview ist geplant
- `completed`: Interview wurde durchgeführt
- `cancelled`: Interview wurde abgesagt
- `rescheduled`: Interview wurde verschoben

## Beziehungen

```
job_postings (1) ──< (N) job_applications
users (1) ──< (N) job_applications (als Mitarbeiter)
job_applications (1) ──< (N) job_application_likes
users (1) ──< (N) job_application_likes (als HR)
job_applications (1) ──< (1) job_application_matches
job_application_matches (1) ──< (N) job_interviews
users (1) ──< (N) job_interviews (als created_by)
```

## Workflow

1. **Mitarbeiter liked Stelle:**
   - Erstellt `job_application` mit `status='liked'` und optionalem `motivation_text`
   - Mitarbeiter wird für HR sichtbar

2. **HR liked Kandidaten:**
   - Erstellt `job_application_like` mit `hr_user_id`
   - System prüft: Gibt es bereits ein Like von diesem HR?
   - Wenn ja: Match erstellen (`job_application_match` mit `status='matched'`)

3. **Match erstellt:**
   - `job_application_match` wird automatisch erstellt
   - Status: `matched`
   - `matched_at` wird gesetzt

4. **Interview-Prozess:**
   - HR kann Interview erstellen (`job_interview`)
   - Match-Status wird auf `interview_scheduled` gesetzt
   - Nach Interview: Status auf `interview_completed`
   - Entscheidung: `accepted` oder `rejected`

## Erweiterbarkeit

Das Modell ist erweiterbar für:
- Mehrere Interviews pro Match
- Interview-Feedback/Notizen
- E-Mail-Benachrichtigungen bei Matches
- Statistiken (Wie viele Likes, Matches, etc.)
- Matching-Algorithmen basierend auf Skills/Profil

## Performance-Überlegungen

- Alle Foreign Keys haben Indizes
- Composite Index auf (job_posting_id, user_id) für schnelle Duplikat-Prüfung
- Composite Index auf (job_application_id, hr_user_id) für schnelle Duplikat-Prüfung
- Index auf status-Felder für Filterung

