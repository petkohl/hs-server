import type { Seed } from '../../../seed.ts';

import {
  cv_certificates,
  cv_education,
  cv_life,
  cv_positions,
  cv_projects,
} from '../../data/cvData.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Faker User IDs (200-209)
      const fakerUserIds = Array.from({ length: 10 }, (_, i) => 200 + i);

      // CVs erstellen und cv_ids sammeln
      const cvIdMap = {};
      for (const userId of fakerUserIds) {
        // CV für diesen User erstellen
        await queryInterface.bulkInsert(
          { tableName: 'cvs', schema: 'profile' },
          [
            {
              profile_id: userId,
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          { transaction }
        );

        // Die cv_id für diesen User abrufen
        const cvResult = await queryInterface.sequelize.query(
          `SELECT cv_id FROM profile.cvs WHERE profile_id = ${userId}`,
          { transaction }
        );
        cvIdMap[userId] = (cvResult[0][0] as any).cv_id;
      }

      // CV-Positionen für Faker-User erstellen (basierend auf existierenden Daten)
      const fakerCvPositions = [];
      fakerUserIds.forEach((userId, index) => {
        const positionsCount = Math.min(4, cv_positions.length);
        for (let j = 0; j < positionsCount; j++) {
          const originalPosition = cv_positions[j];
          fakerCvPositions.push({
            cv_id: cvIdMap[userId],
            company: originalPosition.company,
            title: originalPosition.title,
            description: originalPosition.description,
            tasks: originalPosition.tasks,
            achievements: originalPosition.achievements,
            date_start: originalPosition.date_start,
            date_end: originalPosition.date_end,
            created_at: new Date(),
            updated_at: new Date(),
          });
        }
      });

      if (fakerCvPositions.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_positions', schema: 'profile' },
          fakerCvPositions,
          { transaction }
        );
      }

      // CV-Education für Faker-User erstellen (basierend auf existierenden Daten)
      const fakerCvEducation = [];
      fakerUserIds.forEach((userId, index) => {
        const educationCount = Math.min(3, cv_education.length);
        for (let k = 0; k < educationCount; k++) {
          const originalEducation = cv_education[k];
          fakerCvEducation.push({
            cv_id: cvIdMap[userId],
            institution: originalEducation.institution,
            degree: originalEducation.degree,
            grade: originalEducation.grade,
            description: originalEducation.description,
            date_start: originalEducation.date_start,
            date_end: originalEducation.date_end,
            created_at: new Date(),
            updated_at: new Date(),
          });
        }
      });

      if (fakerCvEducation.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_education', schema: 'profile' },
          fakerCvEducation,
          { transaction }
        );
      }

      // CV-Certificates für Faker-User erstellen (basierend auf existierenden Daten)
      const fakerCvCertificates = [];
      fakerUserIds.forEach((userId, index) => {
        const certificatesCount = Math.min(3, cv_certificates.length);
        for (let l = 0; l < certificatesCount; l++) {
          const originalCertificate = cv_certificates[l];
          fakerCvCertificates.push({
            cv_id: cvIdMap[userId],
            institution: originalCertificate.institution,
            title: originalCertificate.title,
            description: originalCertificate.description,
            date_start: originalCertificate.date_start,
            created_at: new Date(),
            updated_at: new Date(),
          });
        }
      });

      if (fakerCvCertificates.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_certificates', schema: 'profile' },
          fakerCvCertificates,
          { transaction }
        );
      }

      // CV-Life für Faker-User erstellen (basierend auf existierenden Daten)
      const fakerCvLife = [];
      fakerUserIds.forEach((userId, index) => {
        const lifeCount = Math.min(1, cv_life.length);
        for (let m = 0; m < lifeCount; m++) {
          const originalLife = cv_life[m];
          fakerCvLife.push({
            cv_id: cvIdMap[userId],
            title: originalLife.title,
            description: originalLife.description,
            date_start: originalLife.date_start,
            created_at: new Date(),
            updated_at: new Date(),
          });
        }
      });

      if (fakerCvLife.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_life', schema: 'profile' },
          fakerCvLife,
          { transaction }
        );
      }

      // CV-Projects für Faker-User erstellen (basierend auf existierenden Daten)
      const fakerCvProjects = [];
      fakerUserIds.forEach((userId, index) => {
        const projectsCount = Math.min(3, cv_projects.length);
        for (let n = 0; n < projectsCount; n++) {
          const originalProject = cv_projects[n];
          fakerCvProjects.push({
            cv_id: cvIdMap[userId],
            title: originalProject.title,
            description: originalProject.description,
            date_start: originalProject.date_start,
            date_end: originalProject.date_end,
            created_at: new Date(),
            updated_at: new Date(),
          });
        }
      });

      if (fakerCvProjects.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_projects', schema: 'profile' },
          fakerCvProjects,
          { transaction }
        );
      }

      console.log('✅ CV data created for faker users (IDs 200-209)');
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const fakerUserIds = Array.from({ length: 10 }, (_, i) => 200 + i);

      // CV-Daten für Faker-User löschen
      await queryInterface.bulkDelete(
        { tableName: 'cvs', schema: 'profile' },
        { profile_id: fakerUserIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_positions', schema: 'profile' },
        { cv_id: fakerUserIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_education', schema: 'profile' },
        { cv_id: fakerUserIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_certificates', schema: 'profile' },
        { cv_id: fakerUserIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_life', schema: 'profile' },
        { cv_id: fakerUserIds },
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_projects', schema: 'profile' },
        { cv_id: fakerUserIds },
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
