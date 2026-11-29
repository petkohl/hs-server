import { faker } from '@faker-js/faker/locale/de';
import { Course, CourseSkill, LearningSkill } from 'database/models';

import type { Seed } from '../seed.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const courses = await Course.findAll({ transaction });
      const skills = await LearningSkill.findAll({ transaction });

      if (courses.length === 0 || skills.length === 0) {
        console.log(
          'No courses or skills found. Please run course and skill seeders first.'
        );
        return;
      }

      console.log('Creating course-skill associations...');

      const courseSkills = [];

      // Mapping: Kurs-Kategorie → passende Skill-Namen
      const categorySkillMapping: Record<string, string[]> = {
        Technical: [
          'Python Programmierung',
          'JavaScript & TypeScript',
          'Cloud Computing (AWS)',
          'Data Science & Analytics',
        ],
        Leadership: ['Führungskompetenz', 'Change Management', 'Teambuilding'],
        'Soft Skills': [
          'Kommunikation & Präsentation',
          'Konfliktmanagement',
          'Zeitmanagement',
        ],
        Agile: ['Scrum Master', 'Product Owner', 'Projektmanagement'],
        Compliance: ['DSGVO & Datenschutz', 'Arbeitssicherheit'],
        Business: ['Verhandlungsführung'],
        Innovation: ['Design Thinking'],
        Tools: ['Excel für Fortgeschrittene'],
      };

      for (const course of courses) {
        // Finde passende Skills für die Kurs-Kategorie
        const relevantSkillNames =
          categorySkillMapping[course.category || ''] || [];
        const relevantSkills = skills.filter((s) =>
          relevantSkillNames.includes(s.name)
        );

        if (relevantSkills.length === 0) {
          // Fallback: Zufällige Skills
          const randomSkills = faker.helpers.arrayElements(
            skills,
            faker.number.int({ min: 1, max: 3 })
          );
          relevantSkills.push(...randomSkills);
        }

        // 1-3 Skills pro Kurs
        const selectedSkills = faker.helpers.arrayElements(
          relevantSkills,
          Math.min(faker.number.int({ min: 1, max: 3 }), relevantSkills.length)
        );

        selectedSkills.forEach((skill, index) => {
          courseSkills.push({
            course_id: course.course_id,
            skill_id: skill.skill_id,
            proficiency_level:
              course.level ||
              faker.helpers.arrayElement([
                'beginner',
                'intermediate',
                'advanced',
                'expert',
              ] as const),
            is_primary: index === 0, // Erstes Skill ist das Haupt-Lernziel
          });
        });
      }

      await CourseSkill.bulkCreate(courseSkills, { transaction });
      console.log(`✓ Created ${courseSkills.length} course-skill associations`);
      console.log(
        `  - Primary skills: ${courseSkills.filter((cs) => cs.is_primary).length}`
      );
    });
  } catch (error) {
    console.error('Error seeding course-skills:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface } }) => {
  await queryInterface.bulkDelete('course_skills', {});
};
