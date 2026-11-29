# Permission-basiertes Berechtigungssystem

## Übersicht

Das System implementiert ein flexibles **Permission-Based Access Control (PBAC)** mit zusätzlichen **Attribute-Based Access Control (ACL)** Elementen für eine skalierbare Lösung für 200.000+ Benutzer.

## Berechtigungen

### Verfügbare Berechtigungen

| Berechtigung | Beschreibung | Zugriff |
|--------------|-------------|---------|
| `profile:read` | Profile lesen | HR, Admin |
| `profile:write` | Profile bearbeiten | HR, Admin |
| `goal-agreement:create` | Zielvereinbarungen erstellen | Admin |
| `goal-agreement:read` | Zielvereinbarungen lesen | HR, Admin |
| `goal-agreement:write` | Zielvereinbarungen bearbeiten | Admin |
| `admin:all` | Vollzugriff | Admin |

### Permission-Verteilung in Seeder
```typescript
// Automatische Permission-Verteilung (003-users.ts)
// Basis-Permission für alle
userPerms.push({ permission_id: permMap['profile:read'] });

// Spezielle Permissions basierend auf Index
if (idx % 10 === 0) {
  // Admin - Vollzugriff
  userPerms.push({ permission_id: permMap['admin:all'] });
} else if (idx % 10 === 1) {
  // HR Read
  userPerms.push({ permission_id: permMap['profile:read'] });
} else if (idx % 10 === 2) {
  // HR Write
  userPerms.push({ permission_id: permMap['profile:read'] });
  userPerms.push({ permission_id: permMap['profile:write'] });
}
```

## Datenbankstruktur

### Tabellen

#### `permissions`
```sql
permission_id (PK) | name (unique) | description
```

#### `user_permissions` (Zusammengesetzter PK)
```sql
user_id (PK) | permission_id (PK) | context_type | context_id
```

#### `profile_shares` (ACL)
```sql
profile_id | target_user_id | permission
```

## Modelle

### Permission Model
```typescript
@Table({ tableName: 'permissions' })
export class Permission extends Model<Permission> {
  @PrimaryKey
  @Column(DataType.INTEGER)
  declare permission_id: number;

  @Column(DataType.STRING)
  declare name: string;

  @Column(DataType.STRING)
  declare description?: string;
}
```

### UserPermission Model (Zusammengesetzter PK)
```typescript
@Table({ tableName: 'user_permissions', timestamps: false })
export class UserPermission extends Model<UserPermission> {
  @PrimaryKey
  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  declare user_id: number;

  @PrimaryKey
  @ForeignKey(() => Permission)
  @Column(DataType.INTEGER)
  declare permission_id: number;

  @Column(DataType.STRING)
  declare context_type?: string; // z.B. 'department', 'company', null für global

  @Column(DataType.INTEGER)
  declare context_id?: number;   // z.B. department_id, company_id
}
```

### ProfileShare Model (ACL)
```typescript
@Table({ tableName: 'profile_shares', timestamps: false })
export class ProfileShare extends Model<ProfileShare> {
  @PrimaryKey
  @ForeignKey(() => Profile)
  @Column(DataType.INTEGER)
  declare profile_id: number;

  @PrimaryKey
  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  declare target_user_id: number;

  @Column(DataType.STRING)
  declare permission: string; // 'read', 'write'
}
```

## Middleware

### `canViewProfile` Middleware

Prüft Zugriff auf Profile basierend auf:

1. **Admin**: Vollzugriff
2. **Eigene Daten**: Benutzer kann eigene Profile sehen
3. **Manager**: Kann Mitarbeiter sehen (über `manager_id`)
4. **HR**: Kann Profile im eigenen Unternehmen sehen
5. **Individuelle Freigaben**: Über `profile_shares` Tabelle

```typescript
// Verwendung in Routes
router.get('/:user_id', canViewProfile, getProfile);
```

### `requirePermission` Middleware

Prüft spezifische Berechtigungen:

```typescript
// Beispiel
router.post('/profile', requirePermission('profile:write'), updateProfile);
```

## Context-System

### Context-Typen

- `null` = Globale Rolle (Standard)
- `'company'` = Unternehmensspezifisch
- `'department'` = Abteilungsspezifisch (erweiterbar)

### Beispiel Context-Verwendung

```typescript
// Globale Admin-Permission
{ user_id: 1, permission_id: adminPermId, context_type: null, context_id: null }

// HR-Permission für spezifisches Unternehmen
{ user_id: 2, permission_id: hrPermId, context_type: 'company', context_id: 123 }

// Manager-Permission für spezifische Abteilung
{ user_id: 3, permission_id: managerPermId, context_type: 'department', context_id: 456 }
```

## Skalierbarkeit

### Für 200.000+ Benutzer

1. **Indizierung**: Primärschlüssel auf `user_permissions`
2. **Caching**: Permissions cachen
3. **Hierarchie**: Manager-Hierarchie über `manager_id`
4. **Context**: Flexible Kontext-basierte Berechtigungen
5. **ACL**: Individuelle Freigaben über `profile_shares`

### Vorteile des Permission-Systems

1. **Einfacher**: Weniger Komplexität, weniger Tabellen
2. **Flexibler**: Direkte Permission-Zuweisung ohne Rollen-Zwischenschicht
3. **Skalierbarer**: Bei 200.000 Usern einfacher zu verwalten
4. **Granularer**: Sehr feine Berechtigungen möglich

## Migration & Seeder

### Ausführungsreihenfolge

1. **Migration**: `11_roles_permissions_system.ts`
2. **Rollen-Seeder**: `011-roles-permissions.ts` 
3. **User-Seeder**: `003-users.ts`

```bash
npm run migrate:up
npm run seed:011-roles-permissions
npm run seed:003-users
```

## Verwendung

### Backend (Express)

```typescript
// Route mit Middleware
router.get('/profiles', canViewProfile, getCompanyProfiles);
router.get('/profile/:id', canViewProfile, getProfile);
router.put('/profile/:id', checkPermission('profile:write'), updateProfile);
```

### Frontend (React)

```typescript
// Profile Cards anzeigen
<Grid container spacing={2}>
  {profiles.map(profile => (
    <ProfileCard key={profile.user_id} profile={profile} />
  ))}
</Grid>
```

## Erweiterungen

### Neue Rollen hinzufügen

1. **Migration**: Neue Rolle in `011-roles-permissions.ts` hinzufügen
2. **Berechtigungen**: Entsprechende `RolePermission` Einträge
3. **Middleware**: Logik in `canViewProfile` erweitern

### Neue Berechtigungen

1. **Permission Model**: Neue Berechtigung in Seeder hinzufügen
2. **RolePermission**: Mapping zu Rollen
3. **Middleware**: `checkPermission` verwenden

Das System ist flexibel erweiterbar und kann für verschiedene Anforderungen angepasst werden! 