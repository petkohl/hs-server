import type { HRProcessType } from 'database/models/hr_admin/hr_process';

/**
 * Defines which roles can initiate each process type
 * 'employee' = Mitarbeiter kann anstoßen
 * 'hr' = Nur HR kann anstoßen
 * 'both' = Beide können anstoßen
 */
export const processTypeInitiators: Record<
  HRProcessType,
  'both' | 'employee' | 'hr'
> = {
  // Personal Data - Mitarbeiter kann anstoßen
  name_change: 'employee',
  address_change: 'employee',
  bank_account_change: 'employee',
  tax_class_change: 'employee',
  nationality_change: 'employee',
  religion_change: 'employee',
  health_insurance_change: 'employee',
  emergency_contact_change: 'employee',
  disability_status: 'employee',
  driver_license_change: 'employee',

  // Family & Life Events - Mitarbeiter kann anstoßen
  marriage: 'employee',
  divorce: 'employee',
  child_birth: 'employee',
  adoption_foster_child: 'employee',
  death_family_member: 'employee',
  care_family_member: 'employee',
  pregnancy_notification: 'employee',
  parental_leave_request: 'employee',
  part_time_after_parental_leave: 'employee',

  // Employment & Contract - HR kann anstoßen (außer Sabbatical)
  employment_start: 'hr',
  contract_extension: 'hr',
  contract_change: 'hr',
  transfer: 'hr',
  promotion: 'hr',
  probation_end: 'hr',
  termination: 'hr',
  exit: 'hr',
  sabbatical: 'employee',

  // Time & Absence - Mitarbeiter kann anstoßen
  vacation: 'employee',
  sickness: 'employee',
  long_term_illness: 'employee',
  work_accident: 'employee',
  special_leave: 'employee',
  maternity_protection: 'hr', // HR meldet Mutterschutz
  care_leave: 'employee',
  part_time_full_time_change: 'employee',
  homeoffice_status: 'employee',

  // Compensation & Benefits - HR kann anstoßen (außer Jobticket, bAV, Spesen, Reisekosten)
  salary_increase: 'hr',
  bonus_premium: 'hr',
  one_time_payment: 'hr',
  company_car: 'both', // Mitarbeiter oder HR
  job_ticket: 'employee',
  bav: 'employee',
  expenses: 'employee',
  travel_expense: 'employee',

  // Development & Disciplinary - HR kann anstoßen (außer Weiterbildung)
  training: 'both', // Mitarbeiter oder HR
  goal_agreement: 'hr',
  performance_review: 'hr',
  warning: 'hr',

  // IT & Equipment - HR kann anstoßen
  laptop_phone: 'hr',
  software_access: 'hr',
  access_card: 'hr',
  workplace_change: 'hr',

  // Document Events - Mitarbeiter kann Vertrag unterschreiben, Rest HR
  contract_signature: 'employee',
  certificate_creation: 'hr',
  certificates: 'hr',
  payslip: 'hr',
  employment_certificate: 'hr',

  // Legacy
  license_check: 'hr',
  preventive_care: 'hr',
};

/**
 * Defines which roles need to be notified for each process type
 * Roles: 'hr', 'payroll', 'fk' (Führungskraft/Manager), 'it', 'ma' (Mitarbeiter)
 */
export const processTypeNotifications: Record<
  HRProcessType,
  {
    approvalRole?: 'fk' | 'hr';
    requiresApproval?: boolean;
    roles: ('fk' | 'hr' | 'it' | 'ma' | 'payroll')[];
  }
> = {
  // Personal Data
  name_change: { roles: ['hr', 'payroll'] },
  address_change: { roles: [] },
  bank_account_change: { roles: ['payroll'] },
  tax_class_change: { roles: ['payroll'] },
  nationality_change: { roles: ['hr'] },
  religion_change: { roles: ['payroll'] },
  health_insurance_change: { roles: ['hr', 'payroll'] },
  emergency_contact_change: { roles: [] },
  disability_status: { roles: ['hr'] },
  driver_license_change: { roles: [] },

  // Family & Life Events
  marriage: { roles: ['hr', 'payroll'] },
  divorce: { roles: ['hr', 'payroll'] },
  child_birth: { roles: ['hr', 'payroll'] },
  adoption_foster_child: { roles: ['hr', 'payroll'] },
  death_family_member: { roles: ['hr'] },
  care_family_member: { roles: ['hr'] },
  pregnancy_notification: { roles: ['hr'] },
  parental_leave_request: {
    roles: ['hr', 'fk'],
    requiresApproval: true,
    approvalRole: 'fk',
  },
  part_time_after_parental_leave: {
    roles: ['hr', 'fk'],
    requiresApproval: true,
    approvalRole: 'fk',
  },

  // Employment & Contract
  employment_start: { roles: ['ma', 'it', 'payroll'], requiresApproval: false },
  contract_extension: { roles: ['ma', 'payroll'] },
  contract_change: { roles: ['ma', 'payroll'] },
  transfer: {
    roles: ['fk', 'payroll'],
    requiresApproval: true,
    approvalRole: 'fk',
  },
  promotion: { roles: ['ma', 'payroll'] },
  probation_end: { roles: ['hr', 'fk'] },
  termination: { roles: ['hr', 'it', 'payroll'] },
  exit: { roles: ['ma', 'it', 'payroll'] },
  sabbatical: {
    roles: ['hr', 'fk'],
    requiresApproval: true,
    approvalRole: 'fk',
  },

  // Time & Absence
  vacation: { roles: ['fk'], requiresApproval: true, approvalRole: 'fk' },
  sickness: { roles: [] },
  long_term_illness: { roles: ['hr'] },
  work_accident: { roles: ['hr'] },
  special_leave: {
    roles: ['fk', 'hr'],
    requiresApproval: true,
    approvalRole: 'fk',
  },
  maternity_protection: { roles: ['ma'] },
  care_leave: { roles: ['hr'] },
  part_time_full_time_change: {
    roles: ['hr', 'fk'],
    requiresApproval: true,
    approvalRole: 'fk',
  },
  homeoffice_status: {
    roles: ['fk'],
    requiresApproval: true,
    approvalRole: 'fk',
  },

  // Compensation & Benefits
  salary_increase: { roles: ['ma', 'payroll'] },
  bonus_premium: { roles: ['payroll'] },
  one_time_payment: { roles: ['payroll'] },
  company_car: { roles: ['hr'] },
  job_ticket: { roles: [] },
  bav: { roles: ['hr'] },
  expenses: { roles: ['hr', 'payroll'] },
  travel_expense: { roles: ['hr', 'payroll'] },

  // Development & Disciplinary
  training: { roles: ['fk', 'hr'] },
  goal_agreement: { roles: ['ma', 'fk'] },
  performance_review: { roles: [] },
  warning: { roles: [] },

  // IT & Equipment
  laptop_phone: { roles: ['it'] },
  software_access: { roles: ['it'] },
  access_card: { roles: ['it'] },
  workplace_change: { roles: ['it'] },

  // Document Events
  contract_signature: { roles: [] },
  certificate_creation: { roles: [] },
  certificates: { roles: [] },
  payslip: { roles: [] },
  employment_certificate: { roles: [] },

  // Legacy
  license_check: { roles: [] },
  preventive_care: { roles: [] },
};

/**
 * Get process type display name in German
 */
export const getProcessTypeDisplayName = (
  processType: HRProcessType
): string => {
  const displayNames: Record<HRProcessType, string> = {
    // Personal Data
    name_change: 'Namensänderung',
    address_change: 'Adressänderung',
    bank_account_change: 'Bankverbindung ändern',
    tax_class_change: 'Steuerklasse ändern',
    nationality_change: 'Staatsangehörigkeit ändern',
    religion_change: 'Religionszugehörigkeit ändern',
    health_insurance_change: 'Krankenversicherung ändern',
    emergency_contact_change: 'Notfallkontakt ändern',
    disability_status: 'Schwerbehindertenstatus',
    driver_license_change: 'Führerschein neu/Änderung',
    // Family & Life Events
    marriage: 'Heirat',
    divorce: 'Scheidung',
    child_birth: 'Geburt Kind',
    adoption_foster_child: 'Adoption/Pflegekind',
    death_family_member: 'Tod Angehöriger',
    care_family_member: 'Pflege Angehöriger',
    pregnancy_notification: 'Schwangerschaft melden',
    parental_leave_request: 'Elternzeit beantragen',
    part_time_after_parental_leave: 'Teilzeit nach Elternzeit',
    // Employment & Contract
    employment_start: 'Einstellung',
    contract_extension: 'Vertragsverlängerung',
    contract_change: 'Vertragsänderung',
    transfer: 'Versetzung',
    promotion: 'Beförderung',
    probation_end: 'Probezeitende',
    termination: 'Kündigung',
    exit: 'Austritt',
    sabbatical: 'Sabbatical',
    // Time & Absence
    vacation: 'Urlaub',
    sickness: 'Krankheit',
    long_term_illness: 'Langzeiterkrankung',
    work_accident: 'Arbeitsunfall',
    special_leave: 'Sonderurlaub',
    maternity_protection: 'Mutterschutz',
    care_leave: 'Pflegezeit',
    part_time_full_time_change: 'Teilzeit/Vollzeit',
    homeoffice_status: 'Homeoffice-Status',
    // Compensation & Benefits
    salary_increase: 'Gehaltserhöhung',
    bonus_premium: 'Bonus/Prämie',
    one_time_payment: 'Einmalzahlung',
    company_car: 'Dienstwagen',
    job_ticket: 'Jobticket',
    bav: 'bAV',
    expenses: 'Spesen',
    travel_expense: 'Dienstreisen',
    // Development & Disciplinary
    training: 'Weiterbildung',
    goal_agreement: 'Zielvereinbarung',
    performance_review: 'Leistungsbeurteilung',
    warning: 'Abmahnung',
    // IT & Equipment
    laptop_phone: 'Laptop/Handy',
    software_access: 'Softwarezugriff',
    access_card: 'Zugangskarte',
    workplace_change: 'Arbeitsplatzwechsel',
    // Document Events
    contract_signature: 'Vertrag unterschreiben',
    certificate_creation: 'Zeugnis erstellen',
    certificates: 'Bescheinigungen',
    payslip: 'Gehaltsabrechnung',
    employment_certificate: 'Arbeitsbescheinigung',
    // Legacy
    license_check: 'Führerscheinkontrolle',
    preventive_care: 'Vorsorgematrix',
  };

  return displayNames[processType] || processType;
};
