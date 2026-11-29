import { Agoal } from 'database/models/goal_agreement/agoal';
import { GoalAgreementInstance } from 'database/models/goal_agreement/goal_agreement_instance';
import { RatingScaleType } from 'database/models/goal_agreement/goal_agreement_template';
import { UserInstance } from 'database/models/goal_agreement/user_instance';
import { User } from 'database/models/user';

import type { Seed } from '../seed.ts';

export const up: Seed = async ({ context: { sequelize } }) => {
  const now = new Date();

  try {
    await sequelize.transaction(async (transaction) => {
      // 1. Finde oder erstelle Goal Agreement Instance für Company 2
      let goalAgreementInstance = await GoalAgreementInstance.findOne({
        where: { company_id: 2, template_id: 1 },
        transaction,
      });

      if (!goalAgreementInstance) {
        goalAgreementInstance = await GoalAgreementInstance.create(
          {
            template_id: 1, // "Zielvereinbarung 2024" Template
            company_id: 1,
            title: 'Zielvereinbarung 2026',
            year: new Date('2026-01-01'),
            start_date: new Date('2026-01-01'),
            end_date: new Date('2026-12-31'),
            development_goals: false,
            max_goals: 5,
            rating_scale_type: RatingScaleType.COMPASS,
            status: 'ACTIVE',
            activated_at: now,
            created_at: now,
            updated_at: now,
          },
          { transaction }
        );
        // console.log(
        //   'Created new goal agreement instance:',
        //   goalAgreementInstance.instance_id
        // );
      } else {
        console.log(
          'Using existing goal agreement instance:',
          goalAgreementInstance.instance_id
        );
      }

      // 2. Hole alle User von Company 2
      const users = await User.findAll({
        where: { company_id: 1 },
        attributes: ['user_id', 'first_name', 'last_name'],
        transaction,
      });

      // console.log(
      //   `Found ${users.length} users for company 1:`,
      //   users.map((u) => `${u.user_id}: ${u.first_name} ${u.last_name}`)
      // );

      // 3. Erstelle User Instances für jeden User
      const userInstances = [];
      for (const user of users) {
        // console.log(
        //   `Processing user ${user.user_id}: ${user.first_name} ${user.last_name}`
        // );

        // Prüfe ob bereits eine User Instance existiert
        const existingUserInstance = await UserInstance.findOne({
          where: {
            user_id: user.user_id,
            instance_id: goalAgreementInstance.instance_id,
          },
          transaction,
        });

        if (existingUserInstance) {
          // console.log(`User instance already exists for user ${user.user_id}`);
          userInstances.push(existingUserInstance);
          continue;
        }

        try {
          const userInstance = await UserInstance.create(
            {
              user_id: user.user_id,
              instance_id: goalAgreementInstance.instance_id,
              status: 'PENDING',
              created_at: now,
              updated_at: now,
            },
            { transaction }
          );
          // console.log(
          //   `Created user instance for user ${user.user_id}: ${userInstance.user_instance_id}`
          // );
          userInstances.push(userInstance);
        } catch (error) {
          console.error(
            `Error creating user instance for user ${user.user_id}:`,
            error
          );
        }
      }

      // console.log(`Created ${userInstances.length} user instances`);

      // 4. Erstelle Beispiel-Ziele für alle User aus Company 2
      for (const userInstance of userInstances) {
        // console.log(`Checking goals for user ${userInstance.user_id}`);

        // Prüfe ob bereits Ziele existieren
        const existingGoals = await Agoal.findAll({
          where: { user_instance_id: userInstance.user_instance_id },
          transaction,
        });

        if (existingGoals.length > 0) {
          console.log(
            `Goals already exist for user ${userInstance.user_id}, skipping creation`
          );
          continue;
        }

        // Erstelle Beispiel-Ziele für jeden User
        const sampleGoals = [
          {
            content:
              'Umsatzsteigerung um 15% im Q1 2024 durch neue Kundenakquise',
            weight: 30,
            rating: 7,
            rating_comment:
              'Gute Fortschritte, aber noch Potenzial bei der Kundenbindung',
            order_index: 1,
          },
          {
            content:
              'Verbesserung der Kundenzufriedenheit auf 4.5/5 durch optimierte Beratung',
            weight: 25,
            rating: 8,
            rating_comment: 'Sehr gute Bewertungen, Kunden sind zufrieden',
            order_index: 2,
          },
          {
            content: 'Abschluss von 3 neuen Großkundenverträgen bis Ende Q2',
            weight: 20,
            rating: 6,
            rating_comment: '2 Verträge abgeschlossen, 1 noch in Verhandlung',
            order_index: 3,
          },
          {
            content:
              'Teilnahme an 2 Vertriebsschulungen und Anwendung der neuen Methoden',
            weight: 15,
            rating: 9,
            rating_comment:
              'Alle Schulungen besucht, Methoden erfolgreich angewendet',
            order_index: 4,
          },
          {
            content:
              'Erstellung von 5 qualitativ hochwertigen Angeboten pro Monat',
            weight: 10,
            rating: 8,
            rating_comment: 'Durchschnittlich 6 Angebote pro Monat erstellt',
            order_index: 5,
          },
        ];

        for (const goalData of sampleGoals) {
          await Agoal.create(
            {
              user_instance_id: userInstance.user_instance_id,
              content: goalData.content,
              order_index: goalData.order_index,
              weight: goalData.weight,
              rating: goalData.rating,
              rating_comment: goalData.rating_comment,
              is_completed: false,
              created_at: now,
              updated_at: now,
            },
            { transaction }
          );
        }

        // Update User Instance Status zu IN_PROGRESS
        await userInstance.update(
          {
            status: 'IN_PROGRESS',
            started_at: now,
          },
          { transaction }
        );

        // console.log(
        //   `Created ${sampleGoals.length} sample goals for user ${userInstance.user_id}`
        // );
      }

      // console.log('Goal agreement seeding completed successfully!');
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({ context: { sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Lösche alle Goal Agreement Daten
      await Agoal.destroy({ where: {}, transaction });
      await UserInstance.destroy({ where: {}, transaction });
      await GoalAgreementInstance.destroy({ where: {}, transaction });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
