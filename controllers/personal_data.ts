import { Child, EmergencyContact, PersonalData } from 'database/models';
import { User } from 'database/models/user';

import asyncHandler from '../middleware/async';
import ErrorResponse from '../utils/errorResponse';

/**
 * Get personal data for a user
 * @route GET /api/v1/personal-data/:user_id
 * @access Private (own data) / HR (all data) - Authorization handled by canViewHRData middleware
 */
export const getPersonalData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  // Authorization is handled by canViewHRData middleware in routes
  const personalData = await PersonalData.findOne({
    where: { user_id: parseInt(user_id) },
    include: [
      { model: EmergencyContact, as: 'emergency_contacts' },
      { model: Child, as: 'children' },
    ],
  });

  if (!personalData) {
    return next(
      new ErrorResponse(`Personal data not found for user ${user_id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: personalData,
  });
});

/**
 * Create personal data for a user
 * @route POST /api/v1/personal-data
 * @access Private/HR
 */
export const createPersonalData = asyncHandler(async (req, res, next) => {
  const {
    user_id,
    first_name,
    last_name,
    date_of_birth,
    gender,
    nationality,
    street,
    house_number,
    postal_code,
    city,
    country,
    email,
    phone,
    mobile,
    tax_id,
    social_security_number,
    marital_status,
    number_of_children,
  } = req.body;

  // Check if personal data already exists for this user
  const existingData = await PersonalData.findOne({ where: { user_id } });
  if (existingData) {
    return next(
      new ErrorResponse('Personal data already exists for this user', 400)
    );
  }

  const personalData = await PersonalData.create({
    user_id,
    first_name,
    last_name,
    date_of_birth,
    gender,
    nationality,
    street,
    house_number,
    postal_code,
    city,
    country,
    email,
    phone,
    mobile,
    tax_id,
    social_security_number,
    marital_status,
    number_of_children,
  });

  res.status(201).json({
    success: true,
    data: personalData,
  });
});

/**
 * Update personal data
 * @route PUT /api/v1/personal-data/:user_id
 * @access Private (own data) / HR (all data) - Authorization handled by canUpdateHRData middleware
 */
export const updatePersonalData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  let personalData = await PersonalData.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!personalData) {
    return next(
      new ErrorResponse(`Personal data not found for user ${user_id}`, 404)
    );
  }

  // Fields that employees can edit (must match frontend employeeEditableFields)
  const employeeEditableFields = [
    'street',
    'house_number',
    'postal_code',
    'city',
    'country',
    'phone',
    'mobile',
    'email',
    'marital_status',
    'number_of_children',
  ];

  // If it's a self-update (employee updating their own data), filter fields
  let updateData = req.body;
  if (req.isSelfUpdate) {
    updateData = {};
    // Only include fields that employees are allowed to edit
    for (const field of employeeEditableFields) {
      if (req.body.hasOwnProperty(field)) {
        updateData[field] = req.body[field];
      }
    }
  }

  personalData = await personalData.update(updateData);

  res.status(200).json({
    success: true,
    data: personalData,
  });
});

/**
 * Delete personal data
 * @route DELETE /api/v1/personal-data/:user_id
 * @access Private/HR
 */
export const deletePersonalData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  const personalData = await PersonalData.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!personalData) {
    return next(
      new ErrorResponse(`Personal data not found for user ${user_id}`, 404)
    );
  }

  await personalData.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Create emergency contact
 * @route POST /api/v1/personal-data/:user_id/emergency-contact
 * @access Private/HR
 */
export const createEmergencyContact = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { name, relationship, phone, email } = req.body;

  // Get personal_data_id from user_id
  const personalData = await PersonalData.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!personalData) {
    return next(
      new ErrorResponse(`Personal data not found for user ${user_id}`, 404)
    );
  }

  const emergencyContact = await EmergencyContact.create({
    personal_data_id: personalData.personal_data_id,
    name,
    relationship,
    phone,
    email,
  });

  res.status(201).json({
    success: true,
    data: emergencyContact,
  });
});

/**
 * Update emergency contact
 * @route PUT /api/v1/personal-data/emergency-contact/:emergency_contact_id
 * @access Private/HR
 */
export const updateEmergencyContact = asyncHandler(async (req, res, next) => {
  const { emergency_contact_id } = req.params;

  let emergencyContact = await EmergencyContact.findByPk(
    parseInt(emergency_contact_id)
  );

  if (!emergencyContact) {
    return next(
      new ErrorResponse(
        `Emergency contact not found with id ${emergency_contact_id}`,
        404
      )
    );
  }

  emergencyContact = await emergencyContact.update(req.body);

  res.status(200).json({
    success: true,
    data: emergencyContact,
  });
});

/**
 * Delete emergency contact
 * @route DELETE /api/v1/personal-data/emergency-contact/:emergency_contact_id
 * @access Private/HR
 */
export const deleteEmergencyContact = asyncHandler(async (req, res, next) => {
  const { emergency_contact_id } = req.params;

  const emergencyContact = await EmergencyContact.findByPk(
    parseInt(emergency_contact_id)
  );

  if (!emergencyContact) {
    return next(
      new ErrorResponse(
        `Emergency contact not found with id ${emergency_contact_id}`,
        404
      )
    );
  }

  await emergencyContact.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Create child
 * @route POST /api/v1/personal-data/:user_id/child
 * @access Private/HR
 */
export const createChild = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { name, date_of_birth, eligible_for_benefits } = req.body;

  // Get personal_data_id from user_id
  const personalData = await PersonalData.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!personalData) {
    return next(
      new ErrorResponse(`Personal data not found for user ${user_id}`, 404)
    );
  }

  const child = await Child.create({
    personal_data_id: personalData.personal_data_id,
    name,
    date_of_birth,
    eligible_for_benefits,
  });

  res.status(201).json({
    success: true,
    data: child,
  });
});

/**
 * Update child
 * @route PUT /api/v1/personal-data/child/:child_id
 * @access Private/HR
 */
export const updateChild = asyncHandler(async (req, res, next) => {
  const { child_id } = req.params;

  let child = await Child.findByPk(parseInt(child_id));

  if (!child) {
    return next(new ErrorResponse(`Child not found with id ${child_id}`, 404));
  }

  child = await child.update(req.body);

  res.status(200).json({
    success: true,
    data: child,
  });
});

/**
 * Delete child
 * @route DELETE /api/v1/personal-data/child/:child_id
 * @access Private/HR
 */
export const deleteChild = asyncHandler(async (req, res, next) => {
  const { child_id } = req.params;

  const child = await Child.findByPk(parseInt(child_id));

  if (!child) {
    return next(new ErrorResponse(`Child not found with id ${child_id}`, 404));
  }

  await child.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});
