import { Course, Registration, Session, Trainer } from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get all sessions for a course
 * @route GET /api/v1/learning/courses/:course_id/sessions
 * @access Private (All authenticated users)
 */
export const getCourseSessions = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;
  const currentRole = (req.session as any).currentRole;
  const isHr = currentRole === 'hr';

  // Verify course exists
  const course = await Course.findByPk(parseInt(course_id));
  if (!course) {
    return next(new ErrorResponse('Course not found', 404));
  }

  // Build include array based on user role
  const includes: any[] = [
    {
      model: Trainer,
      as: 'trainer',
      attributes: [
        'trainer_id',
        'first_name',
        'last_name',
        'email',
        'is_external',
      ],
    },
  ];

  // Only include registrations for HR users (to avoid exposing user data)
  if (isHr) {
    includes.push({
      model: Registration,
      as: 'registrations',
      required: false,
      attributes: ['registration_id', 'status', 'user_id'],
    });
  }

  // Get all sessions for this course
  const sessions = await Session.findAll({
    where: { course_id: parseInt(course_id) },
    include: includes,
    order: [['session_date_start', 'ASC']],
  });

  res.status(200).json({
    success: true,
    count: sessions.length,
    data: sessions,
  });
});

/**
 * Get single session
 * @route GET /api/v1/learning/sessions/:session_id
 * @access Private (HR only)
 */
export const getSession = asyncHandler(async (req, res, next) => {
  const { session_id } = req.params;

  const session = await Session.findByPk(parseInt(session_id), {
    include: [
      {
        model: Trainer,
        as: 'trainer',
        attributes: [
          'trainer_id',
          'first_name',
          'last_name',
          'email',
          'is_external',
        ],
      },
      {
        model: Course,
        as: 'course',
        attributes: ['course_id', 'title', 'max_participants'],
      },
    ],
  });

  if (!session) {
    return next(new ErrorResponse('Session not found', 404));
  }

  res.status(200).json({
    success: true,
    data: session,
  });
});

/**
 * Create a new session
 * @route POST /api/v1/learning/courses/:course_id/sessions
 * @access Private (HR only)
 */
export const createSession = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;
  const {
    trainer_id,
    title,
    session_date_start,
    session_date_end,
    location,
    location_type,
    meeting_link,
    max_participants,
    status = 'planned',
    notes,
  } = req.body;

  // Verify course exists
  const course = await Course.findByPk(parseInt(course_id));
  if (!course) {
    return next(new ErrorResponse('Course not found', 404));
  }

  // Validate required fields
  if (!session_date_start || !session_date_end) {
    return next(new ErrorResponse('Start and end dates are required', 400));
  }

  // Validate dates
  const startDate = new Date(session_date_start);
  const endDate = new Date(session_date_end);

  if (startDate >= endDate) {
    return next(new ErrorResponse('End date must be after start date', 400));
  }

  // If trainer_id provided, verify trainer exists
  if (trainer_id) {
    const trainer = await Trainer.findByPk(trainer_id);
    if (!trainer) {
      return next(new ErrorResponse('Trainer not found', 404));
    }
  }

  const session = await Session.create({
    course_id: parseInt(course_id),
    trainer_id: trainer_id || null,
    title: title || null,
    session_date_start: startDate,
    session_date_end: endDate,
    location: location || null,
    location_type: location_type || null,
    meeting_link: meeting_link || null,
    max_participants: max_participants || null,
    current_participants: 0,
    status: status as
      | 'cancelled'
      | 'completed'
      | 'confirmed'
      | 'ongoing'
      | 'planned',
    notes: notes || null,
  });

  // Fetch the created session with includes
  const createdSession = await Session.findByPk(session.session_id, {
    include: [
      {
        model: Trainer,
        as: 'trainer',
        attributes: [
          'trainer_id',
          'first_name',
          'last_name',
          'email',
          'is_external',
        ],
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: createdSession,
  });
});

/**
 * Update a session
 * @route PUT /api/v1/learning/sessions/:session_id
 * @access Private (HR only)
 */
export const updateSession = asyncHandler(async (req, res, next) => {
  const { session_id } = req.params;
  const {
    trainer_id,
    title,
    session_date_start,
    session_date_end,
    location,
    location_type,
    meeting_link,
    max_participants,
    status,
    notes,
  } = req.body;

  const session = await Session.findByPk(parseInt(session_id));
  if (!session) {
    return next(new ErrorResponse('Session not found', 404));
  }

  // Validate dates if both are provided
  if (session_date_start && session_date_end) {
    const startDate = new Date(session_date_start);
    const endDate = new Date(session_date_end);

    if (startDate >= endDate) {
      return next(new ErrorResponse('End date must be after start date', 400));
    }
  }

  // If trainer_id provided, verify trainer exists
  if (trainer_id !== undefined && trainer_id !== null) {
    const trainer = await Trainer.findByPk(trainer_id);
    if (!trainer) {
      return next(new ErrorResponse('Trainer not found', 404));
    }
  }

  await session.update({
    trainer_id: trainer_id !== undefined ? trainer_id || null : undefined,
    title: title !== undefined ? title : undefined,
    session_date_start: session_date_start
      ? new Date(session_date_start)
      : undefined,
    session_date_end: session_date_end ? new Date(session_date_end) : undefined,
    location: location !== undefined ? location : undefined,
    location_type: location_type !== undefined ? location_type : undefined,
    meeting_link: meeting_link !== undefined ? meeting_link : undefined,
    max_participants:
      max_participants !== undefined ? max_participants : undefined,
    status: status !== undefined ? status : undefined,
    notes: notes !== undefined ? notes : undefined,
  });

  // Fetch updated session with includes
  const updatedSession = await Session.findByPk(session.session_id, {
    include: [
      {
        model: Trainer,
        as: 'trainer',
        attributes: [
          'trainer_id',
          'first_name',
          'last_name',
          'email',
          'is_external',
        ],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedSession,
  });
});

/**
 * Delete a session
 * @route DELETE /api/v1/learning/sessions/:session_id
 * @access Private (HR only)
 */
export const deleteSession = asyncHandler(async (req, res, next) => {
  const { session_id } = req.params;

  const session = await Session.findByPk(parseInt(session_id));
  if (!session) {
    return next(new ErrorResponse('Session not found', 404));
  }

  // Check if session has registrations
  const registrations = await Registration.findAll({
    where: { session_id: session.session_id },
  });

  if (registrations.length > 0 && session.status !== 'cancelled') {
    // Don't allow deletion if there are registrations (unless already cancelled)
    return next(
      new ErrorResponse(
        'Cannot delete session with existing registrations. Please cancel it instead.',
        400
      )
    );
  }

  // Delete the session
  await session.destroy();

  res.status(200).json({
    success: true,
    data: {},
    message: 'Session deleted successfully',
  });
});

/**
 * Get all trainers (for dropdown in session form)
 * @route GET /api/v1/learning/trainers
 * @access Private (HR only)
 */
export const getTrainers = asyncHandler(async (req, res, next) => {
  const trainers = await Trainer.findAll({
    where: { is_active: true },
    order: [
      ['is_external', 'ASC'], // Internal trainers first
      ['last_name', 'ASC'],
    ],
    attributes: [
      'trainer_id',
      'first_name',
      'last_name',
      'email',
      'is_external',
      'company',
    ],
  });

  res.status(200).json({
    success: true,
    count: trainers.length,
    data: trainers,
  });
});
