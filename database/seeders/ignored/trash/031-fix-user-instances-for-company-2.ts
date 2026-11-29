import { GoalAgreementInstance } from '../../../models/goal_agreement/goal_agreement_instance';
import { UserInstance } from '../../../models/goal_agreement/user_instance';
import { User } from '../../../models/user';

export async function down({ context: { sequelize } }) {
  // Lösche alle User Instances für Company 2
  const instances = await GoalAgreementInstance.findAll({
    where: { company_id: 2 },
  });

  for (const instance of instances) {
    await UserInstance.destroy({
      where: { instance_id: instance.instance_id },
    });
  }
}

export async function up({ context: { sequelize } }) {
  const now = new Date();

  console.log('Starting to fix user instances for company 2...');

  // 1. Finde die Goal Agreement Instance für Company 2
  const goalAgreementInstance = await GoalAgreementInstance.findOne({
    where: { company_id: 2, template_id: 1 },
  });

  if (!goalAgreementInstance) {
    console.log('No goal agreement instance found for company 2');
    return;
  }

  console.log(
    'Found goal agreement instance:',
    goalAgreementInstance.instance_id
  );

  // 2. Hole alle User von Company 2
  const users = await User.findAll({
    where: { company_id: 2 },
    attributes: ['user_id', 'first_name', 'last_name'],
  });

  console.log(
    `Found ${users.length} users for company 2:`,
    users.map((u) => `${u.user_id}: ${u.first_name} ${u.last_name}`)
  );

  // 3. Erstelle User Instances für jeden User
  let createdCount = 0;
  for (const user of users) {
    console.log(
      `Processing user ${user.user_id}: ${user.first_name} ${user.last_name}`
    );

    // Prüfe ob bereits eine User Instance existiert
    const existingUserInstance = await UserInstance.findOne({
      where: {
        user_id: user.user_id,
        instance_id: goalAgreementInstance.instance_id,
      },
    });

    if (existingUserInstance) {
      console.log(`User instance already exists for user ${user.user_id}`);
      continue;
    }

    try {
      const userInstance = await UserInstance.create({
        user_id: user.user_id,
        instance_id: goalAgreementInstance.instance_id,
        status: 'PENDING',
        created_at: now,
        updated_at: now,
      });
      console.log(
        `✅ Created user instance for user ${user.user_id}: ${userInstance.user_instance_id}`
      );
      createdCount++;
    } catch (error) {
      console.error(
        `❌ Error creating user instance for user ${user.user_id}:`,
        error
      );
    }
  }

  console.log(
    `🎉 Successfully created ${createdCount} user instances for company 2`
  );
}
