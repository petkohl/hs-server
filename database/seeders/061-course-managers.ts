import { Course, CourseManager, User } from '../models';

export const up = async () => {
  console.log('Seeding course managers...');

  // Get all courses
  const courses = await Course.findAll();

  // Get all HR users
  const hrUsers = await User.findAll({
    where: { kind: 'hr' },
  });

  if (courses.length === 0 || hrUsers.length === 0) {
    console.log('No courses or HR users found, skipping course managers seed');
    return;
  }

  const courseManagers: any[] = [];

  // For each course, assign managers
  for (const course of courses) {
    // The creator is always the owner
    if (course.created_by_user_id) {
      courseManagers.push({
        course_id: course.course_id,
        user_id: course.created_by_user_id,
        role: 'owner',
        can_edit_sessions: true,
        can_manage_participants: true,
        can_add_managers: true,
        notes: 'Kursersteller und Hauptverantwortlicher',
        created_at: new Date(),
        updated_at: new Date(),
      });
    }

    // Randomly add 0-2 co-managers from other HR users
    const otherHrUsers = hrUsers.filter(
      (u) => u.user_id !== course.created_by_user_id
    );

    const coManagerCount = Math.floor(Math.random() * 3); // 0, 1, or 2 co-managers

    for (let i = 0; i < coManagerCount && i < otherHrUsers.length; i++) {
      const randomIndex = Math.floor(Math.random() * otherHrUsers.length);
      const coManager = otherHrUsers.splice(randomIndex, 1)[0];

      courseManagers.push({
        course_id: course.course_id,
        user_id: coManager.user_id,
        role: 'co_manager',
        can_edit_sessions: Math.random() > 0.3, // 70% können Sessions bearbeiten
        can_manage_participants: Math.random() > 0.2, // 80% können Teilnehmer verwalten
        can_add_managers: Math.random() > 0.7, // 30% können Manager hinzufügen
        notes: 'Mitverwalter des Kurses',
        created_at: new Date(),
        updated_at: new Date(),
      });
    }
  }

  await CourseManager.bulkCreate(courseManagers);

  console.log(`Seeded ${courseManagers.length} course managers`);
};

export const down = async () => {
  await CourseManager.destroy({ where: {}, truncate: true });
};
