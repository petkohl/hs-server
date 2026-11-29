import {
  Course,
  CourseManager,
  CourseSkill,
  CourseTranslation,
  LearningSkill,
  Registration,
  sequelize,
  Session,
  User,
} from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import { translateCourseContent } from '../../services/translateService';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get all courses
 * @route GET /api/v1/learning/courses
 * @access Private (All authenticated users)
 */
export const getCourses = asyncHandler(async (req, res, next) => {
  const { category, level, is_mandatory, is_active, is_historical, search } =
    req.query;

  const whereClause: any = {};

  // Filter by category
  if (category) {
    whereClause.category = category as string;
  }

  // Filter by level
  if (level) {
    whereClause.level = level as string;
  }

  // Filter by mandatory
  if (is_mandatory) {
    whereClause.is_mandatory = is_mandatory === 'true';
  }

  // Filter by historical status (takes precedence over is_active if specified)
  if (is_historical !== undefined) {
    whereClause.is_historical = is_historical === 'true';
  } else if (is_active !== undefined) {
    // Filter by online/offline status (only if is_historical is not specified)
    whereClause.is_active = is_active === 'true';
  } else {
    // Default: only show active courses
    whereClause.is_active = true;
  }

  // Search in title and description
  if (search) {
    whereClause[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { title_en: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
      { description_en: { [Op.iLike]: `%${search}%` } },
      { course_code: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const courses = await Course.findAll({
    where: whereClause,
    include: [
      {
        model: LearningSkill,
        as: 'skills',
        through: { attributes: ['proficiency_level', 'is_primary'] },
      },
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: CourseTranslation,
        as: 'translations',
      },
    ],
    order: [
      ['is_mandatory', 'DESC'],
      ['category', 'ASC'],
      ['title', 'ASC'],
    ],
  });

  res.status(200).json({
    success: true,
    count: courses.length,
    data: courses,
  });
});

/**
 * Get single course by ID
 * @route GET /api/v1/learning/courses/:course_id
 * @access Private (All authenticated users)
 */
export const getCourse = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findByPk(parseInt(course_id), {
    include: [
      {
        model: LearningSkill,
        as: 'skills',
        through: { attributes: ['proficiency_level', 'is_primary'] },
      },
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'managers',
        through: {
          attributes: [
            'role',
            'can_edit_sessions',
            'can_manage_participants',
            'can_add_managers',
          ],
        },
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: CourseTranslation,
        as: 'translations',
      },
      {
        model: Session,
        as: 'sessions',
        where: { status: { [Op.ne]: 'cancelled' } },
        required: false,
        order: [['session_date_start', 'ASC']],
      },
    ],
  });

  if (!course) {
    return next(
      new ErrorResponse(`Kurs mit ID ${course_id} nicht gefunden`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: course,
  });
});

/**
 * Create new course
 * @route POST /api/v1/learning/courses
 * @access Private (HR only)
 */
export const createCourse = asyncHandler(async (req, res, next) => {
  const userId = req.user.user_id;

  const sourceLocale = (req.body.source_locale || 'de').toLowerCase();
  const requestedLocales = Array.from(
    new Set<string>(
      Array.isArray(req.body.requested_locales)
        ? req.body.requested_locales
            .map((locale: any) => `${locale}`.toLowerCase())
            .filter(
              (locale: string) => Boolean(locale) && locale !== sourceLocale
            )
        : []
    )
  );

  // Extract co_manager_ids and skills (will be handled separately)
  const coManagerIds = req.body.co_manager_ids || [];
  const skills = req.body.skills || [];

  // CRITICAL: Build courseData object with ONLY valid Course model column fields
  // Do NOT use spread operator or copy from req.body - explicitly build to prevent any association fields
  // Sequelize will try to interpret ANY field name that matches an association as an association
  const courseData: {
    category: null | string;
    course_code: null | string;
    created_by_user_id: number;
    description: null | string;
    description_en: null | string;
    duration_hours: null | number;
    is_active: boolean;
    is_historical: boolean;
    is_internal: boolean;
    is_mandatory: boolean;
    level: 'beginner' | 'expert' | 'intermediate' | null;
    max_participants: null | number;
    price: null | number;
    source_locale: string;
    title: string;
    title_en: null | string;
  } = {
    title: req.body.title || '',
    title_en: req.body.title_en || null,
    description: req.body.description || null,
    description_en: req.body.description_en || null,
    course_code: req.body.course_code || null,
    category: req.body.category || null,
    level: req.body.level || null,
    duration_hours:
      req.body.duration_hours !== undefined && req.body.duration_hours !== null
        ? req.body.duration_hours
        : null,
    max_participants:
      req.body.max_participants !== undefined &&
      req.body.max_participants !== null
        ? req.body.max_participants
        : null,
    price:
      req.body.price !== undefined && req.body.price !== null
        ? req.body.price
        : null,
    is_internal:
      req.body.is_internal !== undefined ? req.body.is_internal : true,
    is_mandatory: req.body.is_mandatory || false,
    is_active: req.body.is_active !== undefined ? req.body.is_active : false,
    is_historical: req.body.is_historical || false,
    source_locale: sourceLocale,
    created_by_user_id: userId,
  };

  // CRITICAL: Create course with ONLY courseData, no includes
  // course_id will be auto-generated by the database (auto-increment primary key)
  // By using a typed object, we ensure no extra fields (like 'managers') can be included
  const course = await Course.create(courseData as any, {
    include: [],
  });

  // Create owner entry in course_managers
  await CourseManager.create({
    course_id: course.course_id,
    user_id: userId,
    role: 'owner',
    can_edit_sessions: true,
    can_manage_participants: true,
    can_add_managers: true,
    notes: 'Kursersteller und Hauptverantwortlicher',
  });

  // Create co-manager entries
  if (coManagerIds.length > 0) {
    const coManagers = coManagerIds.map((managerId: number) => ({
      course_id: course.course_id,
      user_id: managerId,
      role: 'co_manager',
      can_edit_sessions: true,
      can_manage_participants: true,
      can_add_managers: false,
      notes: 'Mitverwalter des Kurses',
    }));

    await CourseManager.bulkCreate(coManagers);
  }

  if (requestedLocales.length > 0) {
    const translations = await translateCourseContent({
      sourceLocale,
      targetLocales: requestedLocales,
      title: courseData.title,
      description: courseData.description,
    });

    if (translations.length > 0) {
      await CourseTranslation.bulkCreate(
        translations.map((translation) => ({
          course_id: course.course_id,
          locale: translation.locale,
          title: translation.title,
          description: translation.description,
        }))
      );

      const englishTranslation = translations.find(
        (translation) => translation.locale === 'en'
      );

      if (englishTranslation) {
        await course.update({
          title_en: englishTranslation.title,
          description_en: englishTranslation.description,
        });
      }
    }
  }

  // If skills are provided, associate them
  if (skills && Array.isArray(skills) && skills.length > 0) {
    const courseSkills = skills.map((skill: any) => ({
      course_id: course.course_id,
      skill_id: skill.skill_id,
      proficiency_level: skill.proficiency_level || null,
      is_primary: skill.is_primary || false,
    }));

    await CourseSkill.bulkCreate(courseSkills);
  }

  // Fetch the created course with associations
  const createdCourse = await Course.findByPk(course.course_id, {
    include: [
      {
        model: LearningSkill,
        as: 'skills',
        through: { attributes: ['proficiency_level', 'is_primary'] },
      },
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'managers',
        through: {
          attributes: ['role', 'can_edit_sessions', 'can_manage_participants'],
        },
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: CourseTranslation,
        as: 'translations',
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: createdCourse,
  });
});

/**
 * Update course
 * @route PUT /api/v1/learning/courses/:course_id
 * @access Private (HR only)
 */
export const updateCourse = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;

  let course = await Course.findByPk(parseInt(course_id));

  if (!course) {
    return next(
      new ErrorResponse(`Kurs mit ID ${course_id} nicht gefunden`, 404)
    );
  }

  const requestedLocalesRaw = Array.isArray(req.body.requested_locales)
    ? req.body.requested_locales
    : undefined;

  const courseUpdatePayload = { ...req.body };
  delete courseUpdatePayload.translations;
  delete courseUpdatePayload.requested_locales;
  delete courseUpdatePayload.skills;

  if (courseUpdatePayload.source_locale === undefined) {
    courseUpdatePayload.source_locale = course.source_locale;
  }

  // Update course fields
  course = await course.update(courseUpdatePayload);

  if (requestedLocalesRaw !== undefined) {
    const requestedLocales = Array.from(
      new Set<string>(
        requestedLocalesRaw
          .map((locale: any) => `${locale}`.toLowerCase())
          .filter(
            (locale: string) =>
              Boolean(locale) && locale !== course.source_locale
          )
      )
    );

    if (requestedLocales.length === 0) {
      await CourseTranslation.destroy({
        where: { course_id: course.course_id },
      });
      await course.update({
        title_en: null,
        description_en: null,
      });
    } else {
      await CourseTranslation.destroy({
        where: {
          course_id: course.course_id,
          locale: {
            [Op.notIn]: requestedLocales as string[],
          },
        },
      });

      await CourseTranslation.destroy({
        where: {
          course_id: course.course_id,
          locale: {
            [Op.in]: requestedLocales as string[],
          },
        },
      });

      const translations = await translateCourseContent({
        sourceLocale: course.source_locale,
        targetLocales: requestedLocales,
        title: course.title,
        description: course.description,
      });

      if (translations.length > 0) {
        await CourseTranslation.bulkCreate(
          translations.map((translation) => ({
            course_id: course.course_id,
            locale: translation.locale,
            title: translation.title,
            description: translation.description,
          }))
        );
      }

      const englishTranslation = translations.find(
        (translation) => translation.locale === 'en'
      );

      if (requestedLocales.includes('en')) {
        await course.update({
          title_en: englishTranslation?.title || null,
          description_en: englishTranslation?.description || null,
        });
      } else if (englishTranslation === undefined) {
        await course.update({
          title_en: null,
          description_en: null,
        });
      }
    }
  }

  // Update skills if provided
  if (req.body.skills && Array.isArray(req.body.skills)) {
    // Delete existing skill associations
    await CourseSkill.destroy({
      where: { course_id: course.course_id },
    });

    // Create new skill associations
    if (req.body.skills.length > 0) {
      const courseSkills = req.body.skills.map((skill: any) => ({
        course_id: course.course_id,
        skill_id: skill.skill_id,
        proficiency_level: skill.proficiency_level || null,
        is_primary: skill.is_primary || false,
      }));

      await CourseSkill.bulkCreate(courseSkills);
    }
  }

  // Fetch updated course with associations
  const updatedCourse = await Course.findByPk(course.course_id, {
    include: [
      {
        model: LearningSkill,
        as: 'skills',
        through: { attributes: ['proficiency_level', 'is_primary'] },
      },
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'managers',
        through: {
          attributes: ['role', 'can_edit_sessions', 'can_manage_participants'],
        },
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: CourseTranslation,
        as: 'translations',
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedCourse,
  });
});

/**
 * Delete course
 * @route DELETE /api/v1/learning/courses/:course_id
 * @access Private (HR only)
 */
export const deleteCourse = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findByPk(parseInt(course_id));

  if (!course) {
    return next(
      new ErrorResponse(`Kurs mit ID ${course_id} nicht gefunden`, 404)
    );
  }

  // Check if there are any sessions associated with this course
  const sessionsCount = await Session.count({
    where: {
      course_id: course.course_id,
      status: { [Op.notIn]: ['cancelled', 'completed'] },
    },
  });

  if (sessionsCount > 0) {
    return next(
      new ErrorResponse(
        `Kurs kann nicht gelöscht werden, da noch ${sessionsCount} aktive Session(s) existieren`,
        400
      )
    );
  }

  // Soft delete: set course to offline instead of deleting
  await course.update({ is_active: false });

  res.status(200).json({
    success: true,
    message: 'Kurs wurde deaktiviert',
    data: {},
  });
});

/**
 * Get courses managed by current HR user (courses they created)
 * @route GET /api/v1/learning/courses/managed
 * @access Private (HR only)
 */
export const getManagedCourses = asyncHandler(async (req, res, next) => {
  const userId = req.user.user_id;

  // Get all courses created by this HR user (both online and offline for management)
  const courses = await Course.findAll({
    where: {
      created_by_user_id: userId,
      is_active: true,
    },
    include: [
      {
        model: Session,
        as: 'sessions',
        where: { status: { [Op.ne]: 'cancelled' } },
        required: false,
        include: [
          {
            model: Registration,
            as: 'registrations',
            required: false,
            attributes: ['registration_id', 'status', 'user_id'],
          },
        ],
      },
      {
        model: LearningSkill,
        as: 'skills',
        through: { attributes: ['proficiency_level', 'is_primary'] },
      },
      {
        model: CourseTranslation,
        as: 'translations',
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['title', 'ASC'],
    ],
  });

  // Calculate statistics for each course
  const coursesWithStats = courses.map((course: any) => {
    const sessions = course.sessions || [];
    const totalSessions = sessions.length;

    let totalRegistrations = 0;
    let upcomingSessions = 0;
    let completedSessions = 0;

    sessions.forEach((session: any) => {
      const registrations = session.registrations || [];
      totalRegistrations += registrations.filter(
        (r: any) =>
          r.status === 'registered' ||
          r.status === 'confirmed' ||
          r.status === 'attended'
      ).length;

      if (session.status === 'scheduled' || session.status === 'confirmed') {
        upcomingSessions++;
      } else if (session.status === 'completed') {
        completedSessions++;
      }
    });

    return {
      course_id: course.course_id,
      title: course.title,
      title_en: course.title_en,
      course_code: course.course_code,
      category: course.category,
      level: course.level,
      is_mandatory: course.is_mandatory,
      is_active: course.is_active,
      source_locale: course.source_locale,
      duration_hours: course.duration_hours,
      max_participants: course.max_participants,
      price: course.price,
      created_at: course.created_at,
      stats: {
        total_sessions: totalSessions,
        upcoming_sessions: upcomingSessions,
        completed_sessions: completedSessions,
        total_registrations: totalRegistrations,
      },
      skills: course.skills,
      translations: course.translations,
    };
  });

  res.status(200).json({
    success: true,
    count: coursesWithStats.length,
    data: coursesWithStats,
  });
});

/**
 * Get course statistics
 * @route GET /api/v1/learning/courses/:course_id/stats
 * @access Private (HR only)
 */
export const getCourseStats = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findByPk(parseInt(course_id));

  if (!course) {
    return next(
      new ErrorResponse(`Kurs mit ID ${course_id} nicht gefunden`, 404)
    );
  }

  // Get session statistics
  const sessions = await Session.findAll({
    where: { course_id: course.course_id },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('session_id')), 'count'],
      [
        sequelize.fn('SUM', sequelize.col('current_participants')),
        'total_participants',
      ],
    ],
    group: ['status'],
    raw: true,
  });

  const stats = {
    course_id: course.course_id,
    course_title: course.title,
    sessions: sessions,
    total_sessions: sessions.reduce(
      (acc: number, s: any) => acc + parseInt(s.count),
      0
    ),
    total_participants: sessions.reduce(
      (acc: number, s: any) => acc + (parseInt(s.total_participants) || 0),
      0
    ),
  };

  res.status(200).json({
    success: true,
    data: stats,
  });
});
