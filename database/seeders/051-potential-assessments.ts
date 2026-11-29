import { Op } from 'sequelize';

import type { Seed } from '../seed.ts';

import {
  Potential,
  PotentialAssessmentType,
  PotentialCategory,
} from '../models/potential';
import { User } from '../models/user';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Hole 5 IL-User und 5 HR-User und 20 zufällige User aus der Datenbank
      const ilUsers = await User.findAll({
        where: { area: 'IL' },
        limit: 5,
        transaction,
      });

      const hrUsers = await User.findAll({
        where: { area: 'HR' },
        limit: 5,
        transaction,
      });

      const otherUsers = await User.findAll({
        where: {
          area: { [Op.notIn]: ['IL', 'HR'] },
        },
        limit: 20,
        order: sequelize.random(),
        transaction,
      });

      // Wenn nicht genug User gefunden wurden, fülle mit anderen Usern auf
      const totalNeeded = 30;
      const currentCount = ilUsers.length + hrUsers.length + otherUsers.length;
      let additionalUsers = [];

      if (currentCount < totalNeeded) {
        additionalUsers = await User.findAll({
          where: {
            user_id: {
              [Op.notIn]: [...ilUsers, ...hrUsers, ...otherUsers].map((u) => u.user_id),
            },
          },
          limit: totalNeeded - currentCount,
          order: sequelize.random(),
          transaction,
        });
      }

      const users = [...ilUsers, ...hrUsers, ...otherUsers, ...additionalUsers];

      if (users.length === 0) {
        console.log('Keine User gefunden. Bitte zuerst User-Seeder ausführen.');
        return;
      }

      console.log(
        `Gefunden: ${users.length} User für Potenzialeinschätzungen (${ilUsers.length} IL-User, ${hrUsers.length} HR-User, ${otherUsers.length} andere User, ${additionalUsers.length} zusätzliche User)`
      );
      console.log(
        `IL-User: ${ilUsers.map(u => `${u.first_name} ${u.last_name} (${u.email})`).join(', ')}`
      );
      console.log(
        `HR-User: ${hrUsers.map(u => `${u.first_name} ${u.last_name} (${u.email})`).join(', ')}`
      );

      // Verwende einen zufälligen User für die Bewertungen
      const randomUser = await User.findOne({
        order: sequelize.random(),
        transaction,
      });

      const hrUserId = randomUser?.user_id || users[0].user_id;
      const currentYear = new Date().getFullYear();

      // STEP 1: Erstelle zuerst alle Selbsteinschätzungen
      const selfAssessments = [];
      for (const user of users) {
        const selfAssessment = {
          user_id: user.user_id,
          year: currentYear,
          category: getRandomSelfAssessmentCategory(),
          assessment_type: PotentialAssessmentType.SELF_ASSESSMENT,
          comment: getRandomSelfComment(),
          assessed_by_user_id: null,
          related_self_assessment_id: null,
          status: 'SUBMITTED',
          submitted_at: new Date(),
          approved_at: null,
          created_at: new Date(),
          updated_at: new Date(),
        };
        selfAssessments.push(selfAssessment);
      }

      // Füge alle Selbsteinschätzungen in die Datenbank ein
      await queryInterface.bulkInsert('potentials', selfAssessments, {
        transaction,
      });

      // STEP 2: Hole die erstellten Selbsteinschätzungen mit IDs
      const createdSelfAssessments = await sequelize.query(
        `SELECT potential_id, user_id FROM potentials 
         WHERE year = :year AND assessment_type = 'self_assessment' 
         ORDER BY user_id`,
        {
          replacements: { year: currentYear },
          type: sequelize.QueryTypes.SELECT as any,
          transaction,
        }
      ) as any[];

      // STEP 3: Erstelle HR-Einschätzungen mit Referenz auf Selbsteinschätzungen
      const hrAssessments = [];
      for (let i = 0; i < users.length; i++) {
        const user = users[i];
        const correspondingSelfAssessment = createdSelfAssessments.find(
          (sa: any) => sa.user_id === user.user_id
        );

        if (correspondingSelfAssessment) {
          const hrAssessment = {
            user_id: user.user_id,
            year: currentYear,
            category: getRandomCategory(),
            assessment_type: PotentialAssessmentType.HR_ASSESSMENT,
            comment: getRandomComment(),
            assessed_by_user_id: hrUserId,
            related_self_assessment_id: correspondingSelfAssessment.potential_id,
            status: 'APPROVED',
            submitted_at: new Date(),
            approved_at: new Date(),
            created_at: new Date(),
            updated_at: new Date(),
          };
          hrAssessments.push(hrAssessment);
        }
      }

      // Füge alle HR-Einschätzungen in die Datenbank ein
      await queryInterface.bulkInsert('potentials', hrAssessments, {
        transaction,
      });

      console.log(
        `Erstellt: ${selfAssessments.length} Selbsteinschätzungen und ${hrAssessments.length} HR-Einschätzungen für ${users.length} User`
      );
    });
  } catch (error) {
    console.error('Fehler beim Erstellen der Potenzialeinschätzungen:', error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete('potentials', null, { transaction });
      console.log('Alle Potenzialeinschätzungen gelöscht');
    });
  } catch (error) {
    console.error('Fehler beim Löschen der Potenzialeinschätzungen:', error);
    throw error;
  }
};

// Hilfsfunktionen für zufällige Daten
function getRandomCategory(): PotentialCategory {
  const categories = Object.values(PotentialCategory);
  return categories[Math.floor(Math.random() * categories.length)];
}

function getRandomSelfAssessmentCategory(): PotentialCategory {
  // Selbsteinschätzungen können nur bestimmte Kategorien haben
  const selfCategories = [
    PotentialCategory.VERTICAL_DEVELOPMENT_FOCUS,
    PotentialCategory.HORIZONTAL_DEVELOPMENT_FOCUS,
    PotentialCategory.GROW_IN_CURRENT_POSITION,
  ];
  return selfCategories[Math.floor(Math.random() * selfCategories.length)];
}

function getRandomComment(): string {
  const comments = [
    'Starke Leistung in den letzten Monaten, zeigt großes Potenzial für Führungsaufgaben.',
    'Sehr engagiert und lernbereit. Empfehlung für horizontale Entwicklung.',
    'Ausgezeichnete technische Fähigkeiten, könnte von vertikaler Entwicklung profitieren.',
    'Gute Teamarbeit und Kommunikation. Weiteres Wachstum in aktueller Position möglich.',
    'Zeigt Initiative und Verantwortungsbewusstsein. Entwicklungspotenzial vorhanden.',
    'Sehr zuverlässig und detailorientiert. Empfehlung für spezialisierte Rollen.',
    'Starke analytische Fähigkeiten, ideal für komplexere Projekte.',
    'Gute Führungspotenziale erkennbar, sollte gefördert werden.',
    'Sehr kreativ und innovativ. Horizontale Entwicklung empfohlen.',
    'Ausgezeichnete Problemlösungsfähigkeiten, bereit für neue Herausforderungen.',
  ];
  return comments[Math.floor(Math.random() * comments.length)];
}

function getRandomSelfComment(): string {
  const comments = [
    'Ich fühle mich bereit für neue Herausforderungen und möchte mich weiterentwickeln.',
    'Meine Stärken liegen in der Teamarbeit und Kommunikation. Ich möchte diese ausbauen.',
    'Ich interessiere mich für Führungsaufgaben und möchte entsprechende Fähigkeiten entwickeln.',
    'Technische Vertiefung in meinem Bereich wäre für mich sehr interessant.',
    'Ich möchte meine Fähigkeiten in verschiedenen Bereichen erweitern.',
    'Führungspositionen reizen mich sehr, ich möchte mich darauf vorbereiten.',
    'Ich sehe Potenzial für Wachstum in meiner aktuellen Rolle.',
    'Neue Projekte und Verantwortlichkeiten würden mich motivieren.',
    'Ich möchte meine Expertise in anderen Bereichen des Unternehmens einbringen.',
    'Entwicklung in Richtung strategische Aufgaben wäre mein Ziel.',
  ];
  return comments[Math.floor(Math.random() * comments.length)];
}
