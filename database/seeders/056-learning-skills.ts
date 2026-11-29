import type { Seed } from '../seed.ts';

import { LearningSkill } from 'database/models';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      console.log('Creating learning skills...');

      const skills = [
        // Technical Skills
        {
          name: 'Python Programmierung',
          name_en: 'Python Programming',
          description: 'Grundlagen und fortgeschrittene Konzepte der Python-Programmierung',
          description_en: 'Fundamentals and advanced concepts of Python programming',
          category: 'Technical',
          level: 'intermediate',
          is_active: true,
        },
        {
          name: 'JavaScript & TypeScript',
          name_en: 'JavaScript & TypeScript',
          description: 'Moderne JavaScript-Entwicklung mit TypeScript',
          description_en: 'Modern JavaScript development with TypeScript',
          category: 'Technical',
          level: 'intermediate',
          is_active: true,
        },
        {
          name: 'Cloud Computing (AWS)',
          name_en: 'Cloud Computing (AWS)',
          description: 'Amazon Web Services - Grundlagen und Best Practices',
          description_en: 'Amazon Web Services - Fundamentals and Best Practices',
          category: 'Technical',
          level: 'advanced',
          is_active: true,
        },
        {
          name: 'Data Science & Analytics',
          name_en: 'Data Science & Analytics',
          description: 'Datenanalyse und Machine Learning',
          description_en: 'Data Analysis and Machine Learning',
          category: 'Technical',
          level: 'advanced',
          is_active: true,
        },

        // Leadership Skills
        {
          name: 'Führungskompetenz',
          name_en: 'Leadership Skills',
          description: 'Grundlagen und Techniken der Mitarbeiterführung',
          description_en: 'Fundamentals and techniques of employee leadership',
          category: 'Leadership',
          level: 'intermediate',
          is_active: true,
        },
        {
          name: 'Change Management',
          name_en: 'Change Management',
          description: 'Veränderungsprozesse erfolgreich gestalten',
          description_en: 'Successfully managing change processes',
          category: 'Leadership',
          level: 'advanced',
          is_active: true,
        },
        {
          name: 'Teambuilding',
          name_en: 'Team Building',
          description: 'Hochperformante Teams aufbauen und entwickeln',
          description_en: 'Building and developing high-performance teams',
          category: 'Leadership',
          level: 'beginner',
          is_active: true,
        },

        // Soft Skills
        {
          name: 'Kommunikation & Präsentation',
          name_en: 'Communication & Presentation',
          description: 'Effektive Kommunikation und überzeugende Präsentationen',
          description_en: 'Effective communication and compelling presentations',
          category: 'Soft Skills',
          level: 'beginner',
          is_active: true,
        },
        {
          name: 'Konfliktmanagement',
          name_en: 'Conflict Management',
          description: 'Konflikte konstruktiv lösen',
          description_en: 'Resolving conflicts constructively',
          category: 'Soft Skills',
          level: 'intermediate',
          is_active: true,
        },
        {
          name: 'Zeitmanagement',
          name_en: 'Time Management',
          description: 'Prioritäten setzen und effizient arbeiten',
          description_en: 'Setting priorities and working efficiently',
          category: 'Soft Skills',
          level: 'beginner',
          is_active: true,
        },

        // Agile & Project Management
        {
          name: 'Scrum Master',
          name_en: 'Scrum Master',
          description: 'Scrum Framework und agile Methoden',
          description_en: 'Scrum Framework and agile methods',
          category: 'Agile',
          level: 'intermediate',
          is_active: true,
        },
        {
          name: 'Product Owner',
          name_en: 'Product Owner',
          description: 'Produktmanagement und -strategie',
          description_en: 'Product management and strategy',
          category: 'Agile',
          level: 'advanced',
          is_active: true,
        },
        {
          name: 'Projektmanagement',
          name_en: 'Project Management',
          description: 'Klassisches und agiles Projektmanagement',
          description_en: 'Classic and agile project management',
          category: 'Management',
          level: 'intermediate',
          is_active: true,
        },

        // Compliance & Legal
        {
          name: 'DSGVO & Datenschutz',
          name_en: 'GDPR & Data Protection',
          description: 'Datenschutzgrundverordnung in der Praxis',
          description_en: 'General Data Protection Regulation in practice',
          category: 'Compliance',
          level: 'beginner',
          is_active: true,
        },
        {
          name: 'Arbeitssicherheit',
          name_en: 'Occupational Safety',
          description: 'Sicherheit am Arbeitsplatz',
          description_en: 'Safety in the workplace',
          category: 'Compliance',
          level: 'beginner',
          is_active: true,
        },

        // Business Skills
        {
          name: 'Verhandlungsführung',
          name_en: 'Negotiation Skills',
          description: 'Erfolgreich verhandeln',
          description_en: 'Successful negotiation',
          category: 'Business',
          level: 'advanced',
          is_active: true,
        },
        {
          name: 'Design Thinking',
          name_en: 'Design Thinking',
          description: 'Innovative Lösungen entwickeln',
          description_en: 'Developing innovative solutions',
          category: 'Innovation',
          level: 'intermediate',
          is_active: true,
        },
        {
          name: 'Excel für Fortgeschrittene',
          name_en: 'Advanced Excel',
          description: 'Fortgeschrittene Excel-Techniken und Datenanalyse',
          description_en: 'Advanced Excel techniques and data analysis',
          category: 'Tools',
          level: 'advanced',
          is_active: true,
        },
      ];

      await LearningSkill.bulkCreate(skills, { transaction });
      console.log(`✓ Created ${skills.length} learning skills`);
    });
  } catch (error) {
    console.error('Error seeding learning skills:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface } }) => {
  await queryInterface.bulkDelete('learning_skills', {});
};

