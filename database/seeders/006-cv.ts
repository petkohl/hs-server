import type { Seed } from 'database/seed';

import { faker } from '@faker-js/faker';
import { CV_Position } from 'database/models/profile/cv/cv_position';
import {
  cv_certificates,
  cv_education,
  cv_life,
  cv_positions,
  cv_projects,
  cvData,
} from 'database/seeders/data/cvData';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Erst prüfen, welche Profile existieren
      const existingProfiles = await queryInterface.sequelize.query(
        `SELECT profile_id FROM profile.profiles ORDER BY profile_id`,
        { transaction }
      );

      const profileIds = existingProfiles[0].map((row: any) => row.profile_id);
      // console.log(`Found ${profileIds.length} existing profiles:`, profileIds);

      if (profileIds.length === 0) {
        console.log('No profiles found, skipping CV creation');
        return;
      }

      // Nur CVs für existierende Profile erstellen
      const validCvData = cvData.filter((cv) =>
        profileIds.includes(cv.profile_id)
      );
      // console.log(`Creating ${validCvData.length} CVs for existing profiles`);

      if (validCvData.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cvs', schema: 'profile' },
          validCvData,
          { transaction }
        );
      }

      // Nur CV-Positionen für existierende CVs erstellen
      const validCvIds = validCvData.map((cv) => cv.profile_id); // profile_id wird als cv_id verwendet
      const validPositions = cv_positions.filter((pos) =>
        validCvIds.includes(pos.cv_id)
      );

      if (validPositions.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_positions', schema: 'profile' },
          validPositions,
          { transaction }
        );
      }

      // Nur CV-Education für existierende CVs erstellen
      const validEducation = cv_education.filter((edu) =>
        validCvIds.includes(edu.cv_id)
      );

      if (validEducation.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_education', schema: 'profile' },
          validEducation,
          { transaction }
        );
      }

      // Nur CV-Certificates für existierende CVs erstellen
      const validCertificates = cv_certificates.filter((cert) =>
        validCvIds.includes(cert.cv_id)
      );

      if (validCertificates.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_certificates', schema: 'profile' },
          validCertificates,
          { transaction }
        );
      }

      // Nur CV-Life für existierende CVs erstellen
      const validLife = cv_life.filter((life) =>
        validCvIds.includes(life.cv_id)
      );

      if (validLife.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'cv_life', schema: 'profile' },
          validLife,
          { transaction }
        );
      }

      // Nur CV-Projects für existierende CVs erstellen
      const validProjects = cv_projects.filter((proj) =>
        validCvIds.includes(proj.cv_id)
      );

      if (validProjects.length > 0) {
        const projects = [];
        const positions = await CV_Position.findAll({ transaction });

        validProjects.forEach((project) => {
          const related_positions = positions.filter(
            (p) => p.cv_id === project.cv_id
          );
          if (related_positions.length === 0) return;
          const selected_position =
            faker.helpers.arrayElement(related_positions);
          const newEntry = {
            ...project,
            cv_position_id: selected_position.cv_position_id,
          };
          projects.push(newEntry);
        });

        if (projects.length > 0) {
          await queryInterface.bulkInsert(
            { tableName: 'cv_projects', schema: 'profile' },
            projects,
            { transaction }
          );
        }
      }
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
      await queryInterface.bulkDelete(
        { tableName: 'cvs', schema: 'profile' },
        null,
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_positions', schema: 'profile' },
        null,
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_education', schema: 'profile' },
        null,
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_certificates', schema: 'profile' },
        null,
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_life', schema: 'profile' },
        null,
        { transaction }
      );
      await queryInterface.bulkDelete(
        { tableName: 'cv_projects', schema: 'profile' },
        null,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
