import { faker } from '@faker-js/faker/locale/de';
import { Registration, Session } from 'database/models';
import { User } from 'database/models';

import type { Seed } from '../seed.ts';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      const sessions = await Session.findAll({
        where: {
          status: ['planned', 'confirmed', 'ongoing', 'completed'],
        },
        transaction,
      });

      const users = await User.findAll({ transaction });

      if (sessions.length === 0 || users.length === 0) {
        console.log(
          'No sessions or users found. Please run session and user seeders first.'
        );
        return;
      }

      console.log('Creating registrations...');

      const registrations = [];

      for (const session of sessions) {
        // Anzahl Teilnehmer basierend auf current_participants
        const participantCount = session.current_participants;

        if (participantCount === 0) continue;

        // Zufällige User auswählen
        const selectedUsers = faker.helpers.arrayElements(
          users,
          Math.min(participantCount, users.length)
        );

        // Wähle einen HR User als "registered_by"
        const hrUser = users.find((u) => u.kind === 'hr') || null;

        selectedUsers.forEach((user, index) => {
          const registrationDate = new Date(session.session_date_start);
          registrationDate.setDate(
            registrationDate.getDate() - faker.number.int({ min: 7, max: 30 })
          );

          let status:
            | 'attended'
            | 'cancelled'
            | 'confirmed'
            | 'no_show'
            | 'registered'
            | 'waitlist';
          let completion_status:
            | 'completed'
            | 'failed'
            | 'in_progress'
            | 'not_started'
            | null = null;
          let attendance_confirmed = false;
          let certificate_issued = false;
          let certificate_date: Date | null = null;

          if (session.status === 'completed') {
            status = faker.helpers.arrayElement([
              'attended',
              'attended',
              'attended',
              'no_show',
              'cancelled',
            ] as const);
            attendance_confirmed = status === 'attended';

            if (status === 'attended') {
              completion_status = faker.helpers.arrayElement([
                'completed',
                'completed',
                'completed',
                'failed',
              ] as const);

              if (completion_status === 'completed') {
                certificate_issued = faker.datatype.boolean(0.8); // 80% bekommen Zertifikat
                if (certificate_issued) {
                  certificate_date = new Date(session.session_date_end);
                  certificate_date.setDate(
                    certificate_date.getDate() +
                      faker.number.int({ min: 1, max: 7 })
                  );
                }
              }
            }
          } else if (session.status === 'ongoing') {
            status = faker.helpers.arrayElement([
              'confirmed',
              'attended',
            ] as const);
            completion_status =
              status === 'attended' ? 'in_progress' : 'not_started';
          } else if (session.status === 'confirmed') {
            status = faker.helpers.arrayElement([
              'confirmed',
              'confirmed',
              'registered',
            ] as const);
            completion_status = 'not_started';
          } else {
            status = faker.helpers.arrayElement([
              'registered',
              'waitlist',
            ] as const);
            completion_status = 'not_started';
          }

          // Einige wurden von HR angemeldet, andere haben sich selbst angemeldet
          const registered_by_user_id =
            faker.datatype.boolean(0.3) && hrUser
              ? hrUser.user_id
              : user.user_id;

          registrations.push({
            session_id: session.session_id,
            user_id: user.user_id,
            registration_date: registrationDate,
            status,
            attendance_confirmed,
            completion_status,
            certificate_issued,
            certificate_date,
            notes: faker.datatype.boolean(0.1) ? faker.lorem.sentence() : null,
            registered_by_user_id,
            cancellation_reason:
              status === 'cancelled'
                ? faker.helpers.arrayElement([
                    'Terminkonflikt',
                    'Krankheit',
                    'Dienstliche Gründe',
                    'Persönliche Gründe',
                  ])
                : null,
          });
        });
      }

      await Registration.bulkCreate(registrations, { transaction });

      console.log(
        `✓ Created ${registrations.length} registrations across ${sessions.length} sessions`
      );
      console.log(
        `  - Attended: ${registrations.filter((r) => r.status === 'attended').length}`
      );
      console.log(
        `  - Confirmed: ${registrations.filter((r) => r.status === 'confirmed').length}`
      );
      console.log(
        `  - Registered: ${registrations.filter((r) => r.status === 'registered').length}`
      );
      console.log(
        `  - Cancelled: ${registrations.filter((r) => r.status === 'cancelled').length}`
      );
      console.log(
        `  - Certificates issued: ${registrations.filter((r) => r.certificate_issued).length}`
      );
    });
  } catch (error) {
    console.error('Error seeding registrations:', error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface } }) => {
  await queryInterface.bulkDelete('registrations', {});
};
