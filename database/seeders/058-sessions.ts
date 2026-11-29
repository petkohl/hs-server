import { faker } from '@faker-js/faker/locale/de';
import { Course, Session, Trainer } from 'database/models';

import type { Seed } from '../seed.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const courses = await Course.findAll({ transaction });
      const trainers = await Trainer.findAll({
        where: { is_active: true },
        transaction,
      });

      if (courses.length === 0) {
        console.log('No courses found. Please run course seeder first.');
        return;
      }

      console.log('Creating sessions...');

      const sessions = [];
      const today = new Date();

      // Für jeden Kurs 1-3 Sessions erstellen
      for (const course of courses) {
        const sessionCount = faker.number.int({ min: 1, max: 3 });

        for (let i = 0; i < sessionCount; i++) {
          // Session-Datum: einige in der Vergangenheit, einige in der Zukunft
          const daysOffset = faker.number.int({ min: -60, max: 120 });
          const sessionStart = new Date(today);
          sessionStart.setDate(sessionStart.getDate() + daysOffset);
          sessionStart.setHours(9, 0, 0, 0);

          const sessionEnd = new Date(sessionStart);
          sessionEnd.setHours(
            sessionStart.getHours() + (course.duration_hours || 8)
          );

          // Status basierend auf Datum
          let status:
            | 'cancelled'
            | 'completed'
            | 'confirmed'
            | 'ongoing'
            | 'planned';
          if (daysOffset < -7) {
            status = faker.helpers.arrayElement([
              'completed',
              'completed',
              'completed',
              'cancelled',
            ] as const);
          } else if (daysOffset < 0) {
            status = faker.helpers.arrayElement([
              'ongoing',
              'confirmed',
            ] as const);
          } else if (daysOffset < 14) {
            status = faker.helpers.arrayElement([
              'confirmed',
              'planned',
            ] as const);
          } else {
            status = 'planned';
          }

          const locationType = faker.helpers.arrayElement([
            'onsite',
            'online',
            'hybrid',
          ] as const);

          sessions.push({
            course_id: course.course_id,
            trainer_id:
              trainers.length > 0
                ? faker.helpers.arrayElement(trainers).trainer_id
                : null,
            title: i > 0 ? `${course.title} - Termin ${i + 1}` : null,
            session_date_start: sessionStart,
            session_date_end: sessionEnd,
            location:
              locationType === 'onsite'
                ? faker.helpers.arrayElement([
                    'Raum 301',
                    'Raum 405',
                    'Konferenzraum A',
                    'Schulungsraum 1',
                    'Hauptsitz München',
                  ])
                : locationType === 'online'
                  ? null
                  : faker.helpers.arrayElement([
                      'Raum 201 + Online',
                      'Hybrid Setup',
                    ]),
            location_type: locationType,
            meeting_link: ['hybrid', 'online'].includes(locationType)
              ? faker.helpers.arrayElement([
                  'https://zoom.us/j/' + faker.string.numeric(10),
                  'https://teams.microsoft.com/l/meetup-join/' +
                    faker.string.alphanumeric(20),
                ])
              : null,
            max_participants: course.max_participants,
            current_participants:
              status === 'completed'
                ? faker.number.int({
                    min: Math.floor((course.max_participants || 10) * 0.7),
                    max: course.max_participants || 10,
                  })
                : status === 'cancelled'
                  ? 0
                  : faker.number.int({
                      min: 0,
                      max: Math.floor((course.max_participants || 10) * 0.8),
                    }),
            status,
            notes:
              status === 'cancelled'
                ? 'Abgesagt wegen zu wenig Anmeldungen'
                : faker.datatype.boolean(0.2)
                  ? faker.lorem.sentence()
                  : null,
          });
        }
      }

      await Session.bulkCreate(sessions, { transaction });
      console.log(
        `✓ Created ${sessions.length} sessions across ${courses.length} courses`
      );
      console.log(
        `  - Completed: ${sessions.filter((s) => s.status === 'completed').length}`
      );
      console.log(
        `  - Confirmed: ${sessions.filter((s) => s.status === 'confirmed').length}`
      );
      console.log(
        `  - Planned: ${sessions.filter((s) => s.status === 'planned').length}`
      );
      console.log(
        `  - Cancelled: ${sessions.filter((s) => s.status === 'cancelled').length}`
      );
    });
  } catch (error) {
    console.error('Error seeding sessions:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface } }) => {
  await queryInterface.bulkDelete('sessions', {});
};
