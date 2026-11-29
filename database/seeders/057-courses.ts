import { faker } from '@faker-js/faker/locale/de';
import { Course } from 'database/models';
import { User } from 'database/models';

import type { Seed } from '../seed.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Hole einen HR User als Ersteller
      const hrUser = await User.findOne({
        where: { kind: 'hr' },
        transaction,
      });

      console.log('Creating courses...');

      const courses: Array<{
        category: string;
        course_code: string;
        created_by_user_id: null | number;
        description: string;
        description_en: string;
        duration_hours: number;
        is_active: boolean;
        is_internal: boolean;
        is_mandatory: boolean;
        level: 'beginner' | 'expert' | 'intermediate';
        max_participants: number;
        price: number;
        title: string;
        title_en: string;
      }> = [
        // Technical Courses
        {
          title: 'Python für Einsteiger',
          title_en: 'Python for Beginners',
          description:
            'Dieser Kurs vermittelt die Grundlagen der Python-Programmierung. Keine Vorkenntnisse erforderlich.',
          description_en:
            'This course teaches the basics of Python programming. No prior knowledge required.',
          course_code: 'PY-101',
          category: 'Technical',
          duration_hours: 16,
          level: 'beginner',
          max_participants: 12,
          price: 890.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Advanced JavaScript & TypeScript',
          title_en: 'Advanced JavaScript & TypeScript',
          description:
            'Fortgeschrittene Konzepte in JavaScript und TypeScript für erfahrene Entwickler.',
          description_en:
            'Advanced concepts in JavaScript and TypeScript for experienced developers.',
          course_code: 'JS-201',
          category: 'Technical',
          duration_hours: 24,
          level: 'expert',
          max_participants: 10,
          price: 1290.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Cloud Computing Fundamentals (AWS)',
          title_en: 'Cloud Computing Fundamentals (AWS)',
          description:
            'Einführung in Amazon Web Services und Cloud-Computing-Konzepte.',
          description_en:
            'Introduction to Amazon Web Services and cloud computing concepts.',
          course_code: 'CLOUD-101',
          category: 'Technical',
          duration_hours: 20,
          level: 'intermediate',
          max_participants: 15,
          price: 1490.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },

        // Leadership Courses
        {
          title: 'Führungskräfte-Entwicklung',
          title_en: 'Leadership Development',
          description:
            'Entwickeln Sie Ihre Führungskompetenzen und lernen Sie moderne Führungsmethoden kennen.',
          description_en:
            'Develop your leadership skills and learn modern leadership methods.',
          course_code: 'LEAD-101',
          category: 'Leadership',
          duration_hours: 16,
          level: 'intermediate',
          max_participants: 12,
          price: 1190.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Change Management Praxis',
          title_en: 'Change Management Practice',
          description:
            'Praktische Werkzeuge und Methoden für erfolgreiche Veränderungsprozesse.',
          description_en:
            'Practical tools and methods for successful change processes.',
          course_code: 'CHANGE-201',
          category: 'Leadership',
          duration_hours: 12,
          level: 'expert',
          max_participants: 8,
          price: 990.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },

        // Soft Skills Courses
        {
          title: 'Effektive Kommunikation',
          title_en: 'Effective Communication',
          description:
            'Verbessern Sie Ihre Kommunikationsfähigkeiten für den beruflichen Alltag.',
          description_en:
            'Improve your communication skills for professional daily life.',
          course_code: 'COM-101',
          category: 'Soft Skills',
          duration_hours: 8,
          level: 'beginner',
          max_participants: 15,
          price: 590.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Konfliktmanagement',
          title_en: 'Conflict Management',
          description:
            'Lernen Sie, Konflikte konstruktiv zu lösen und ein positives Arbeitsklima zu schaffen.',
          description_en:
            'Learn to resolve conflicts constructively and create a positive work environment.',
          course_code: 'CONF-101',
          category: 'Soft Skills',
          duration_hours: 8,
          level: 'intermediate',
          max_participants: 12,
          price: 690.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },

        // Agile Courses
        {
          title: 'Certified Scrum Master',
          title_en: 'Certified Scrum Master',
          description:
            'Offizielle Scrum Master Zertifizierung mit praktischen Übungen.',
          description_en:
            'Official Scrum Master certification with practical exercises.',
          course_code: 'SCRUM-201',
          category: 'Agile',
          duration_hours: 16,
          level: 'intermediate',
          max_participants: 16,
          price: 1590.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Product Owner Training',
          title_en: 'Product Owner Training',
          description:
            'Werden Sie ein effektiver Product Owner mit diesem praxisnahen Training.',
          description_en:
            'Become an effective Product Owner with this hands-on training.',
          course_code: 'PO-201',
          category: 'Agile',
          duration_hours: 16,
          level: 'expert',
          max_participants: 12,
          price: 1690.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },

        // Compliance Courses (Mandatory)
        {
          title: 'DSGVO & Datenschutz Schulung',
          title_en: 'GDPR & Data Protection Training',
          description:
            'Pflichtschulung zu Datenschutz und DSGVO für alle Mitarbeiter.',
          description_en:
            'Mandatory training on data protection and GDPR for all employees.',
          course_code: 'DSGVO-001',
          category: 'Compliance',
          duration_hours: 4,
          level: 'beginner',
          max_participants: 25,
          price: 0.0,
          is_internal: true,
          is_mandatory: true,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Arbeitssicherheit & Gesundheitsschutz',
          title_en: 'Occupational Safety & Health Protection',
          description:
            'Jährliche Pflichtschulung zu Arbeitssicherheit und Gesundheitsschutz.',
          description_en:
            'Annual mandatory training on occupational safety and health protection.',
          course_code: 'SAFE-001',
          category: 'Compliance',
          duration_hours: 3,
          level: 'beginner',
          max_participants: 30,
          price: 0.0,
          is_internal: true,
          is_mandatory: true,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },

        // Business Skills
        {
          title: 'Erfolgreich Verhandeln',
          title_en: 'Successful Negotiation',
          description:
            'Verhandlungstechniken für bessere Ergebnisse im Business.',
          description_en: 'Negotiation techniques for better business results.',
          course_code: 'NEG-201',
          category: 'Business',
          duration_hours: 12,
          level: 'expert',
          max_participants: 10,
          price: 1190.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Design Thinking Workshop',
          title_en: 'Design Thinking Workshop',
          description:
            'Innovative Lösungen entwickeln mit Design Thinking Methoden.',
          description_en:
            'Develop innovative solutions with Design Thinking methods.',
          course_code: 'DT-101',
          category: 'Innovation',
          duration_hours: 16,
          level: 'intermediate',
          max_participants: 12,
          price: 1290.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
        {
          title: 'Excel für Profis',
          title_en: 'Excel for Professionals',
          description:
            'Fortgeschrittene Excel-Techniken, Pivot-Tabellen, Makros und Datenanalyse.',
          description_en:
            'Advanced Excel techniques, pivot tables, macros and data analysis.',
          course_code: 'XL-201',
          category: 'Tools',
          duration_hours: 8,
          level: 'expert',
          max_participants: 15,
          price: 790.0,
          is_internal: true,
          is_mandatory: false,
          is_active: true,
          created_by_user_id: hrUser?.user_id || null,
        },
      ];

      await Course.bulkCreate(courses, { transaction });
      console.log(
        `✓ Created ${courses.length} courses (${courses.filter((c) => c.is_mandatory).length} mandatory)`
      );
    });
  } catch (error) {
    console.error('Error seeding courses:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface } }) => {
  await queryInterface.bulkDelete('courses', {});
};
