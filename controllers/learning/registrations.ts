import { Registration, Session, Course, User } from 'database/models';
import { Op } from 'sequelize';

import { sequelize } from '../../database/models';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get user's course registrations
 * @route GET /api/v1/learning/registrations
 * @access Private (Own data or HR)
 */
export const getMyRegistrations = asyncHandler(async (req, res, next) => {
  const userId = req.user.user_id;
  const { status, upcoming } = req.query;

  const whereClause: any = { user_id: userId };

  // Filter by status
  if (status) {
    whereClause.status = status as string;
  }

  const sessionWhere: any = {};

  // Filter for upcoming sessions only
  if (upcoming === 'true') {
    sessionWhere.session_date_start = {
      [Op.gte]: new Date(),
    };
  }

  const registrations = await Registration.findAll({
    where: whereClause,
    include: [
      {
        model: Session,
        as: 'session',
        where: Object.keys(sessionWhere).length > 0 ? sessionWhere : undefined,
        include: [
          {
            model: Course,
            as: 'course',
          },
        ],
      },
    ],
    order: [[{ model: Session, as: 'session' }, 'session_date_start', 'ASC']],
  });

  res.status(200).json({
    success: true,
    count: registrations.length,
    data: registrations,
  });
});

/**
 * Register for a session
 * @route POST /api/v1/learning/sessions/:session_id/register
 * @access Private (All authenticated users)
 */
export const registerForSession = asyncHandler(async (req, res, next) => {
  const { session_id } = req.params;
  const userId = req.user.user_id;
  const currentRole = (req.session as any).currentRole;

  // HR users cannot register for courses
  if (currentRole === 'hr') {
    return next(
      new ErrorResponse('HR-Benutzer können sich nicht zu Kursen anmelden', 403)
    );
  }

  // Check if session exists
  const session = await Session.findByPk(parseInt(session_id), {
    include: [{ model: Course, as: 'course' }],
  });

  if (!session) {
    return next(new ErrorResponse(`Session mit ID ${session_id} nicht gefunden`, 404));
  }

  // Check if session is in the future
  if (new Date(session.session_date_start) < new Date()) {
    return next(
      new ErrorResponse('Anmeldung nicht möglich: Session hat bereits begonnen', 400)
    );
  }

  // Check if session is not cancelled
  if (session.status === 'cancelled') {
    return next(new ErrorResponse('Anmeldung nicht möglich: Session wurde abgesagt', 400));
  }

  // Check if already registered
  const existingRegistration = await Registration.findOne({
    where: {
      session_id: parseInt(session_id),
      user_id: userId,
    },
  });

  if (existingRegistration) {
    return next(new ErrorResponse('Sie sind bereits für diese Session angemeldet', 400));
  }

  // Get max participants (from session or course)
  const maxParticipants = session.max_participants || (session as any).course?.max_participants;

  // Check if session is full
  let registrationStatus: 'registered' | 'waitlist' = 'registered';
  
  if (maxParticipants && session.current_participants >= maxParticipants) {
    registrationStatus = 'waitlist';
  }

  // Create registration
  const registration = await Registration.create({
    session_id: parseInt(session_id),
    user_id: userId,
    registration_date: new Date(),
    status: registrationStatus,
    attendance_confirmed: false,
    completion_status: 'not_started',
    certificate_issued: false,
    certificate_date: null,
    notes: req.body.notes || null,
    registered_by_user_id: userId, // Self-registration
    cancellation_reason: null,
  });

  // Update session participant count if not on waitlist
  if (registrationStatus === 'registered') {
    await session.increment('current_participants');
  }

  // Fetch registration with associations
  const createdRegistration = await Registration.findByPk(registration.registration_id, {
    include: [
      {
        model: Session,
        as: 'session',
        include: [{ model: Course, as: 'course' }],
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: registrationStatus === 'waitlist' 
      ? 'Anmeldung erfolgreich - Sie wurden auf die Warteliste gesetzt'
      : 'Anmeldung erfolgreich',
    data: createdRegistration,
  });
});

/**
 * Cancel registration
 * @route DELETE /api/v1/learning/registrations/:registration_id
 * @access Private (Own registration or HR)
 */
export const cancelRegistration = asyncHandler(async (req, res, next) => {
  const { registration_id } = req.params;
  const userId = req.user.user_id;
  const currentRole = (req.session as any).currentRole;

  const registration = await Registration.findByPk(parseInt(registration_id), {
    include: [{ model: Session, as: 'session' }],
  });

  if (!registration) {
    return next(
      new ErrorResponse(`Anmeldung mit ID ${registration_id} nicht gefunden`, 404)
    );
  }

  // Check if user owns this registration or is HR
  if (registration.user_id !== userId && currentRole !== 'hr') {
    return next(
      new ErrorResponse('Keine Berechtigung, diese Anmeldung zu stornieren', 403)
    );
  }

  // Check if session has already started
  const session = (registration as any).session;
  if (session && new Date(session.session_date_start) < new Date()) {
    return next(
      new ErrorResponse('Stornierung nicht möglich: Session hat bereits begonnen', 400)
    );
  }

  // Update registration status
  await registration.update({
    status: 'cancelled',
    cancellation_reason: req.body.reason || 'Storniert durch Teilnehmer',
  });

  // Decrement session participant count if registration was confirmed
  if (session && ['registered', 'confirmed'].includes(registration.status)) {
    await Session.decrement('current_participants', {
      where: { session_id: session.session_id },
    });
  }

  res.status(200).json({
    success: true,
    message: 'Anmeldung wurde storniert',
    data: registration,
  });
});

/**
 * Get all registrations for a session (HR only)
 * @route GET /api/v1/learning/sessions/:session_id/registrations
 * @access Private (HR only)
 */
export const getSessionRegistrations = asyncHandler(async (req, res, next) => {
  const { session_id } = req.params;
  const { status } = req.query;

  const whereClause: any = { session_id: parseInt(session_id) };

  if (status) {
    whereClause.status = status as string;
  }

  const registrations = await Registration.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'participant',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'registeredBy',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
    order: [['registration_date', 'ASC']],
  });

  res.status(200).json({
    success: true,
    count: registrations.length,
    data: registrations,
  });
});

/**
 * Update registration status (HR only)
 * @route PUT /api/v1/learning/registrations/:registration_id
 * @access Private (HR only)
 */
export const updateRegistration = asyncHandler(async (req, res, next) => {
  const { registration_id } = req.params;

  const registration = await Registration.findByPk(parseInt(registration_id));

  if (!registration) {
    return next(
      new ErrorResponse(`Anmeldung mit ID ${registration_id} nicht gefunden`, 404)
    );
  }

  const updatedRegistration = await registration.update(req.body);

  res.status(200).json({
    success: true,
    data: updatedRegistration,
  });
});

