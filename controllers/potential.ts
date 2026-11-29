import {
  Potential,
  PotentialAssessmentType,
  PotentialCategory,
} from 'database/models/potential';
import { User } from 'database/models/user';
import { Op, QueryTypes } from 'sequelize';

import asyncHandler from '../middleware/async';
import ErrorResponse from '../utils/errorResponse';
import { Notification } from 'database/models/notification';
import { Company } from 'database/models/company';

/**
 * Get all potential assessments
 * @route GET /api/v1/potentials
 * @access Private
 */
export const getPotentials = asyncHandler(async (req, res, next) => {
  const { user_id, year, category, assessment_type, status, company_id } = req.query;
  const { user } = req; // Get the current user from the request

  const whereClause: any = {};

  if (user_id) {
    whereClause.user_id = parseInt(user_id as string);
  }

  if (year) {
    whereClause.year = parseInt(year as string);
  }

  if (category) {
    whereClause.category = category as string;
  }

  if (assessment_type) {
    whereClause.assessment_type = assessment_type as string;
  }

  if (status) {
    whereClause.status = status as string;
  }

  let potentials;

  // Determine user role and apply appropriate filtering
  const currentRole = (req.session as any).currentRole;
  const isHrUser = currentRole === 'hr';
  const isEmployeeUser = currentRole === 'employee';

  if (company_id) {
    // For company-wide queries (HR view), use raw SQL for better performance
    let query = `
      SELECT DISTINCT p.*
      FROM potentials p
      INNER JOIN users u ON p.user_id = u.user_id
      WHERE u.company_id = :company_id
    `;

    // Apply role-based filtering
    if (isEmployeeUser) {
      // Employees can see their own submitted self-assessments and HR assessments that are submitted/approved
      query += ` AND p.user_id = :current_user_id AND (
        (p.assessment_type = 'self_assessment' AND p.status = 'SUBMITTED')
        OR (p.assessment_type = 'hr_assessment' AND (p.status = 'SUBMITTED' OR p.status = 'APPROVED'))
      )`;
    } else if (isHrUser) {
      // HR can see all submitted self-assessments and all HR assessments
      query += ` AND (
        (p.assessment_type = 'self_assessment' AND p.status = 'SUBMITTED')
        OR p.assessment_type = 'hr_assessment'
      )`;
    } else {
      // Default: only show submitted self-assessments
      query += ` AND p.assessment_type = 'self_assessment' AND p.status = 'SUBMITTED'`;
    }

    // Add additional filters
    query += `${year ? ' AND p.year = :year' : ''}`;
    query += `${category ? ' AND p.category = :category' : ''}`;
    query += `${assessment_type ? ' AND p.assessment_type = :assessment_type' : ''}`;
    query += `${status ? ' AND p.status = :status' : ''}`;
    query += ` ORDER BY p.year DESC, p.created_at DESC`;

    const replacements: any = { company_id: parseInt(company_id as string) };
    if (isEmployeeUser) {
      replacements.current_user_id = user.user_id;
    }
    if (year) replacements.year = parseInt(year as string);
    if (category) replacements.category = category;
    if (assessment_type) replacements.assessment_type = assessment_type;
    if (status) replacements.status = status;

    potentials = await Potential.sequelize!.query(query, {
      replacements,
      type: QueryTypes.SELECT,
      model: Potential,
      mapToModel: true,
    });


    // Load associations for the results
    const potentialIds = potentials.map((p: any) => p.potential_id);
    if (potentialIds.length > 0) {
      potentials = await Potential.findAll({
        where: { potential_id: potentialIds },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['user_id', 'first_name', 'last_name', 'email', 'company_id', 'area'],
          },
          {
            model: User,
            as: 'assessed_by_user',
            attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
            required: false,
          },
        ],
        order: [
          ['year', 'DESC'],
          ['created_at', 'DESC'],
        ],
      });
    }
  } else {
    // For general queries without company filter - apply role-based filtering
    if (isEmployeeUser) {
      // Employees can only see their own submitted self-assessments
      whereClause.user_id = user.user_id;
      whereClause.assessment_type = 'self_assessment';
      whereClause.status = 'SUBMITTED';
    } else if (isHrUser) {
      // HR can see all submitted self-assessments and all HR assessments
      whereClause[Op.or] = [
        { assessment_type: 'self_assessment', status: 'SUBMITTED' },
        { assessment_type: 'hr_assessment' },
      ];
    } else {
      // Default: only show submitted self-assessments for the current user
      whereClause.user_id = user.user_id;
      whereClause.assessment_type = 'self_assessment';
      whereClause.status = 'SUBMITTED';
    }

    potentials = await Potential.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['user_id', 'first_name', 'last_name', 'email', 'company_id'],
        },
        {
          model: User,
          as: 'assessed_by_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
          required: false,
        },
      ],
      order: [
        ['year', 'DESC'],
        ['created_at', 'DESC'],
      ],
    });
  }

  res.status(200).json(potentials);
});

/**
 * Get potential assessments for a specific user
 * @route GET /api/v1/potentials/user/:user_id
 * @access Private
 */
export const getPotentialsByUser = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { year } = req.query;
  const { user } = req; // Get the current user from the request

  const whereClause: any = {
    user_id: parseInt(user_id),
  };

  if (year) {
    whereClause.year = parseInt(year as string);
  }

  // Apply role-based filtering
  const currentRole = (req.session as any).currentRole;
  const isHrUser = currentRole === 'hr';
  const isEmployeeUser = currentRole === 'employee';
  const targetUserId = parseInt(user_id);

  if (isEmployeeUser) {
    // Employees can see their own self-assessments (both DRAFT and SUBMITTED) and HR assessments that are submitted/approved
    if (targetUserId !== user.user_id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You can only view your own potential assessments.' 
      });
    }
    // Allow both self-assessments and HR assessments for employees
    // Filtering by status will be handled in the frontend
  } else if (isHrUser) {
    // HR can see all submitted self-assessments and all HR assessments
    // No additional restrictions for HR
  } else {
    // Default: show self-assessments for the current user (both DRAFT and SUBMITTED)
    if (targetUserId !== user.user_id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You can only view your own potential assessments.' 
      });
    }
    whereClause.assessment_type = 'self_assessment';
    // Remove status filter so users can see both DRAFT and SUBMITTED assessments
  }

  const potentials = await Potential.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'company_id'],
      },
      {
        model: User,
        as: 'assessed_by_user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
        required: false,
      },
    ],
    order: [
      ['year', 'DESC'],
      ['created_at', 'DESC'],
    ],
  });

  res.status(200).json(potentials);
});

/**
 * Get potential assessments by year
 * @route GET /api/v1/potentials/year/:year
 * @access Private
 */
export const getPotentialsByYear = asyncHandler(async (req, res, next) => {
  const { year } = req.params;
  const { category, assessment_type, status } = req.query;
  const { user } = req; // Get the current user from the request

  const whereClause: any = {
    year: parseInt(year),
  };

  if (category) {
    whereClause.category = category as string;
  }

  if (assessment_type) {
    whereClause.assessment_type = assessment_type as string;
  }

  if (status) {
    whereClause.status = status as string;
  }

  // Apply role-based filtering
  const currentRole = (req.session as any).currentRole;
  const isHrUser = currentRole === 'hr';
  const isEmployeeUser = currentRole === 'employee';

  if (isEmployeeUser) {
    // Employees can only see their own submitted self-assessments
    whereClause.user_id = user.user_id;
    whereClause.assessment_type = 'self_assessment';
    whereClause.status = 'SUBMITTED';
  } else if (isHrUser) {
    // HR can see all submitted self-assessments and all HR assessments
    // No additional restrictions for HR
  } else {
    // Default: only show submitted self-assessments for the current user
    whereClause.user_id = user.user_id;
    whereClause.assessment_type = 'self_assessment';
    whereClause.status = 'SUBMITTED';
  }

  const potentials = await Potential.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
      },
      {
        model: User,
        as: 'assessed_by_user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
        required: false,
      },
    ],
    order: [['created_at', 'DESC']],
  });

  if (!potentials || potentials.length === 0) {
    return next(
      new ErrorResponse(`No potential assessments found for year ${year}`, 404)
    );
  }

  res.status(200).json(potentials);
});

/**
 * Get a specific potential assessment
 * @route GET /api/v1/potentials/:potential_id
 * @access Private
 */
export const getPotential = asyncHandler(async (req, res, next) => {
  const { potential_id } = req.params;
  const { user } = req; // Get the current user from the request

  const potential = await Potential.findByPk(potential_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
      },
      {
        model: User,
        as: 'assessed_by_user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
        required: false,
      },
    ],
  });

  if (!potential) {
    return next(new ErrorResponse('Potential assessment not found', 404));
  }

  // Apply role-based access control
  const currentRole = (req.session as any).currentRole;
  const isHrUser = currentRole === 'hr';
  const isEmployeeUser = currentRole === 'employee';

  if (isEmployeeUser) {
    // Employees can only see their own submitted self-assessments
    if (potential.user_id !== user.user_id || 
        potential.assessment_type !== 'self_assessment' || 
        potential.status !== 'SUBMITTED') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You can only view your own submitted self-assessments.' 
      });
    }
  } else if (!isHrUser) {
    // Default: only show submitted self-assessments for the current user
    if (potential.user_id !== user.user_id || 
        potential.assessment_type !== 'self_assessment' || 
        potential.status !== 'SUBMITTED') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You can only view your own submitted self-assessments.' 
      });
    }
  }

  res.status(200).json(potential);
});

/**
 * Create a new potential assessment
 * @route POST /api/v1/potentials
 * @access Private
 */
export const createPotential = asyncHandler(async (req, res, next) => {
  const {
    user_id,
    year,
    category,
    assessment_type,
    comment,
    assessed_by_user_id,
    related_self_assessment_id,
  } = req.body;

  // Validate required fields
  if (!user_id || !year || !category || !assessment_type) {
    return next(
      new ErrorResponse(
        'user_id, year, category, and assessment_type are required',
        400
      )
    );
  }

  // Validate category based on assessment type
  const validCategories =
    assessment_type === PotentialAssessmentType.SELF_ASSESSMENT
      ? [
          'vertical_development_focus',
          'horizontal_development_focus',
          'grow_in_current_position',
        ]
      : Object.values(PotentialCategory);

  if (!validCategories.includes(category)) {
    return next(
      new ErrorResponse(
        `Invalid category '${category}' for assessment type '${assessment_type}'`,
        400
      )
    );
  }

  // Allow multiple assessments per year for both self-assessments and HR assessments
  // This enables HR to create new assessments for each self-assessment cycle

  // For self-assessments, assessed_by_user_id should be null
  const finalAssessedByUserId =
    assessment_type === PotentialAssessmentType.SELF_ASSESSMENT
      ? null
      : assessed_by_user_id;

  const potential = await Potential.create({
    user_id,
    year,
    category,
    assessment_type,
    comment,
    assessed_by_user_id: finalAssessedByUserId,
    related_self_assessment_id:
      assessment_type === PotentialAssessmentType.HR_ASSESSMENT
        ? related_self_assessment_id
        : null,
    status: 'DRAFT',
  });

  // Fetch the created potential with associations
  const createdPotential = await Potential.findByPk(potential.potential_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
      },
      {
        model: User,
        as: 'assessed_by_user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
        required: false,
      },
    ],
  });

  res.status(201).json({ success: true, data: createdPotential });
});

/**
 * Update a potential assessment
 * @route PUT /api/v1/potentials/:potential_id
 * @access Private
 */
export const updatePotential = asyncHandler(async (req, res, next) => {
  const { potential_id } = req.params;
  const { category, comment, status, assessed_by_user_id } = req.body;

  // Check if potential exists
  const existingPotential = await Potential.findByPk(potential_id);
  if (!existingPotential) {
    return next(new ErrorResponse('Potential assessment not found', 404));
  }

  // Validate category if provided
  if (category) {
    const validCategories =
      existingPotential.assessment_type ===
      PotentialAssessmentType.SELF_ASSESSMENT
        ? [
            'vertical_development_focus',
            'horizontal_development_focus',
            'grow_in_current_position',
          ]
        : Object.values(PotentialCategory);

    if (!validCategories.includes(category)) {
      return next(
        new ErrorResponse(
          `Invalid category '${category}' for assessment type '${existingPotential.assessment_type}'`,
          400
        )
      );
    }
  }

  // Allow multiple assessments per year for both self-assessments and HR assessments
  // No duplicate checking needed as HR can create multiple assessments per user/year

  // Prepare update data
  const updateData: any = {};

  if (category !== undefined) updateData.category = category;
  if (comment !== undefined) updateData.comment = comment;
  if (status !== undefined) updateData.status = status;

  // Handle assessed_by_user_id based on assessment type
  if (assessed_by_user_id !== undefined) {
    updateData.assessed_by_user_id =
      existingPotential.assessment_type ===
      PotentialAssessmentType.SELF_ASSESSMENT
        ? null
        : assessed_by_user_id;
  }

  // Handle status transitions
  if (status === 'SUBMITTED' && existingPotential.status === 'DRAFT') {
    updateData.submitted_at = new Date();
  } else if (
    status === 'APPROVED' &&
    existingPotential.status === 'SUBMITTED'
  ) {
    updateData.approved_at = new Date();
  }

  const [updatedRowsCount] = await Potential.update(updateData, {
    where: { potential_id: parseInt(potential_id) },
  });

  if (updatedRowsCount === 0) {
    return next(
      new ErrorResponse('Potential assessment could not be updated', 400)
    );
  }

  // Fetch the updated potential with associations
  const updatedPotential = await Potential.findByPk(potential_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
      },
      {
        model: User,
        as: 'assessed_by_user',
        attributes: ['user_id', 'first_name', 'last_name', 'email', 'area'],
        required: false,
      },
    ],
  });

  // Send notifications asynchronously if status changed to SUBMITTED or APPROVED
  if ((status === 'SUBMITTED' && existingPotential.status === 'DRAFT') || 
      (status === 'APPROVED' && existingPotential.status === 'SUBMITTED') ||
      (status === 'APPROVED' && existingPotential.status === 'DRAFT')) {
    
    console.log(`[POTENTIAL NOTIFICATION] Status change detected: ${existingPotential.status} -> ${status}, Assessment type: ${existingPotential.assessment_type}`);
    
    // Send notifications asynchronously to avoid blocking the response
    setImmediate(async () => {
      try {
        if (existingPotential.assessment_type === 'self_assessment') {
          // Notify HR when employee submits self-assessment
          
          // Find employee and company
          const employee = await User.findByPk(existingPotential.user_id, {
            include: [{ model: Company, as: 'company' }]
          });
          
          if (employee && employee.company) {
            // Find all HR users in the same company
            const hrUsers = await User.findAll({
              where: {
                company_id: employee.company.company_id,
                [Op.or]: [
                  { kind: 'hr' },
                  { current_login_type: 'hr' }
                ]
              }
            });

            const categoryDisplayNames: { [key: string]: string } = {
              'vertical_development_focus': 'Vertikale Entwicklung',
              'horizontal_development_focus': 'Horizontale Entwicklung', 
              'grow_in_current_position': 'In aktueller Position wachsen',
              'development_review_required': 'Entwicklungsreview erforderlich',
            };

            const categoryDisplayName = categoryDisplayNames[existingPotential.category] || existingPotential.category;
            const employeeName = `${employee.first_name} ${employee.last_name}`;

            // Create notifications for all HR users
            const notifications = hrUsers.map(hrUser => ({
              user_id: hrUser.user_id,
              type: 'potential_assessment_submitted' as const,
              title: 'Neue Potenzialbewertung eingereicht',
              message: `${employeeName} hat eine Potenzialbewertung für das Jahr ${existingPotential.year} eingereicht (${categoryDisplayName}).`,
              target_role: 'hr' as const,
              data: {
                employee_id: existingPotential.user_id,
                employee_name: employeeName,
                potential_id: parseInt(potential_id),
                year: existingPotential.year,
                category: existingPotential.category,
                category_display_name: categoryDisplayName,
              },
            }));

            await Notification.bulkCreate(notifications);
          }
        } else if (existingPotential.assessment_type === 'hr_assessment') {
          // Only send SUBMITTED notification if status is actually SUBMITTED (not APPROVED)
          if (status === 'SUBMITTED') {
            const hrUser = await User.findByPk(req.user?.user_id);
            const hrUserName = hrUser ? `${hrUser.first_name} ${hrUser.last_name}` : 'HR';

            const categoryDisplayNames: { [key: string]: string } = {
              'vertical_development_focus': 'Vertikale Entwicklung',
              'horizontal_development_focus': 'Horizontale Entwicklung', 
              'grow_in_current_position': 'In aktueller Position wachsen',
              'development_review_required': 'Entwicklungsreview erforderlich',
            };

            const categoryDisplayName = categoryDisplayNames[existingPotential.category] || existingPotential.category;

            // Create notification for the employee
            await Notification.create({
              user_id: existingPotential.user_id,
              type: 'potential_assessment_hr_submitted',
              title: 'HR Potenzialbewertung eingereicht',
              message: `${hrUserName} hat eine HR Potenzialbewertung für das Jahr ${existingPotential.year} eingereicht (${categoryDisplayName}).`,
              target_role: 'employee',
              data: {
                hr_user_id: req.user?.user_id,
                hr_user_name: hrUserName,
                potential_id: parseInt(potential_id),
                year: existingPotential.year,
                category: existingPotential.category,
                category_display_name: categoryDisplayName,
              },
            });
          }
        }
      } catch (error) {
        console.error('[POTENTIAL CONTROLLER] Failed to send notification:', error);
        // Don't fail the request if notification fails
      }
    });

    // Handle APPROVED status notifications (both SUBMITTED->APPROVED and DRAFT->APPROVED)
    if (status === 'APPROVED' && (existingPotential.status === 'SUBMITTED' || existingPotential.status === 'DRAFT')) {
      console.log(`[POTENTIAL NOTIFICATION] APPROVED notification triggered for HR assessment, user_id: ${existingPotential.user_id}`);
      setImmediate(async () => {
        try {
          if (existingPotential.assessment_type === 'hr_assessment') {
            // Notify employee when HR approves HR assessment
            const hrUser = await User.findByPk(req.user?.user_id);
            const hrUserName = hrUser ? `${hrUser.first_name} ${hrUser.last_name}` : 'HR';

            const categoryDisplayNames: { [key: string]: string } = {
              'vertical_development_focus': 'Vertikale Entwicklung',
              'horizontal_development_focus': 'Horizontale Entwicklung', 
              'grow_in_current_position': 'In aktueller Position wachsen',
              'development_review_required': 'Entwicklungsreview erforderlich',
            };

            const categoryDisplayName = categoryDisplayNames[existingPotential.category] || existingPotential.category;

            // Create notification for the employee
            const notification = await Notification.create({
              user_id: existingPotential.user_id,
              type: 'potential_assessment_hr_approved',
              title: 'HR Potenzialbewertung abgeschlossen',
              message: `${hrUserName} hat eine HR Potenzialbewertung für das Jahr ${existingPotential.year} abgeschlossen (${categoryDisplayName}).`,
              target_role: 'employee',
              data: {
                hr_user_id: req.user?.user_id,
                hr_user_name: hrUserName,
                potential_id: parseInt(potential_id),
                year: existingPotential.year,
                category: existingPotential.category,
                category_display_name: categoryDisplayName,
              },
            });
            
            console.log(`[POTENTIAL NOTIFICATION] Successfully created approval notification:`, notification.toJSON());
          }
        } catch (error) {
          console.error('[POTENTIAL CONTROLLER] Failed to send approval notification:', error);
          // Don't fail the request if notification fails
        }
      });
    }
  }

  res.status(200).json({ success: true, data: updatedPotential });
});

/**
 * Delete a potential assessment
 * @route DELETE /api/v1/potentials/:potential_id
 * @access HR/Admin
 */
export const deletePotential = asyncHandler(async (req, res, next) => {
  const { potential_id } = req.params;

  const deletedRowsCount = await Potential.destroy({
    where: { potential_id: parseInt(potential_id) },
  });

  if (deletedRowsCount === 0) {
    return next(new ErrorResponse('Potential assessment not found', 404));
  }

  res.status(200).json({ success: true });
});

/**
 * Submit a potential assessment (DRAFT -> SUBMITTED)
 * @route PUT /api/v1/potentials/:potential_id/submit
 * @access Private
 */
export const submitPotential = asyncHandler(async (req, res, next) => {
  const { potential_id } = req.params;

  const potential = await Potential.findByPk(potential_id);
  if (!potential) {
    return next(new ErrorResponse('Potential assessment not found', 404));
  }

  if (potential.status !== 'DRAFT') {
    return next(
      new ErrorResponse(
        `Cannot submit assessment with status '${potential.status}'`,
        400
      )
    );
  }

  const [updatedRowsCount] = await Potential.update(
    {
      status: 'SUBMITTED',
      submitted_at: new Date(),
    },
    {
      where: { potential_id: parseInt(potential_id) },
    }
  );

  if (updatedRowsCount === 0) {
    return next(
      new ErrorResponse('Potential assessment could not be submitted', 400)
    );
  }

  // Send notifications based on assessment type
  
  if (potential.assessment_type === 'self_assessment') {
    // Notify HR when employee submits self-assessment
    try {
      // Find employee and company
      const employee = await User.findByPk(potential.user_id, {
        include: [{ model: Company, as: 'company' }]
      });
      
      if (employee && employee.company) {
        // Find all HR users in the same company
        const hrUsers = await User.findAll({
          where: {
            company_id: employee.company.company_id,
            [Op.or]: [
              { kind: 'hr' },
              { current_login_type: 'hr' }
            ]
          }
        });

        const categoryDisplayNames: { [key: string]: string } = {
          'vertical_development_focus': 'Vertikale Entwicklung',
          'horizontal_development_focus': 'Horizontale Entwicklung', 
          'grow_in_current_position': 'In aktueller Position wachsen',
          'development_review_required': 'Entwicklungsreview erforderlich',
        };

        const categoryDisplayName = categoryDisplayNames[potential.category] || potential.category;
        const employeeName = `${employee.first_name} ${employee.last_name}`;

        // Create notifications for all HR users
        const notifications = hrUsers.map(hrUser => ({
          user_id: hrUser.user_id,
          type: 'potential_assessment_submitted' as const,
          title: 'Neue Potenzialbewertung eingereicht',
          message: `${employeeName} hat eine Potenzialbewertung für das Jahr ${potential.year} eingereicht (${categoryDisplayName}).`,
          target_role: 'hr' as const,
          data: {
            employee_id: potential.user_id,
            employee_name: employeeName,
            potential_id: parseInt(potential_id),
            year: potential.year,
            category: potential.category,
            category_display_name: categoryDisplayName,
          },
        }));

        await Notification.bulkCreate(notifications);
      }
    } catch (error) {
      console.error('[POTENTIAL CONTROLLER] Failed to send notification for potential assessment submission:', error);
      // Don't fail the request if notification fails
    }
  } else if (potential.assessment_type === 'hr_assessment') {
    // Notify employee when HR submits assessment
    try {
      const hrUser = await User.findByPk(req.user?.user_id);
      const hrUserName = hrUser ? `${hrUser.first_name} ${hrUser.last_name}` : 'HR';
      
      const categoryDisplayNames: { [key: string]: string } = {
        'vertical_development_focus': 'Vertikale Entwicklung',
        'horizontal_development_focus': 'Horizontale Entwicklung', 
        'grow_in_current_position': 'In aktueller Position wachsen',
        'development_review_required': 'Entwicklungsreview erforderlich',
      };

      const categoryDisplayName = categoryDisplayNames[potential.category] || potential.category;

      // Create notification for the employee
      await Notification.create({
        user_id: potential.user_id,
        type: 'potential_assessment_hr_submitted',
        title: 'HR Potenzialbewertung eingereicht',
        message: `${hrUserName} hat eine HR Potenzialbewertung für das Jahr ${potential.year} eingereicht (${categoryDisplayName}).`,
        target_role: 'employee',
        data: {
          hr_user_id: req.user?.user_id,
          hr_user_name: hrUserName,
          potential_id: parseInt(potential_id),
          year: potential.year,
          category: potential.category,
          category_display_name: categoryDisplayName,
        },
      });

    } catch (error) {
      console.error('[POTENTIAL CONTROLLER] Failed to send notification for HR assessment submission:', error);
      // Don't fail the request if notification fails
    }
  }

  res.status(200).json({ success: true });
});

/**
 * Approve a potential assessment (SUBMITTED -> APPROVED)
 * @route PUT /api/v1/potentials/:potential_id/approve
 * @access HR/Admin
 */
export const approvePotential = asyncHandler(async (req, res, next) => {
  const { potential_id } = req.params;

  const potential = await Potential.findByPk(potential_id);
  if (!potential) {
    return next(new ErrorResponse('Potential assessment not found', 404));
  }

  if (potential.status !== 'SUBMITTED') {
    return next(
      new ErrorResponse(
        `Cannot approve assessment with status '${potential.status}'`,
        400
      )
    );
  }

  const [updatedRowsCount] = await Potential.update(
    {
      status: 'APPROVED',
      approved_at: new Date(),
    },
    {
      where: { potential_id: parseInt(potential_id) },
    }
  );

  if (updatedRowsCount === 0) {
    return next(
      new ErrorResponse('Potential assessment could not be approved', 400)
    );
  }

  // Send notification to employee when HR approves their assessment
  setImmediate(async () => {
    try {
      if (potential.assessment_type === 'hr_assessment') {
        // Notify employee when HR approves HR assessment
        const hrUser = await User.findByPk(req.user?.user_id);
        const hrUserName = hrUser ? `${hrUser.first_name} ${hrUser.last_name}` : 'HR';

        const categoryDisplayNames: { [key: string]: string } = {
          'vertical_development_focus': 'Vertikale Entwicklung',
          'horizontal_development_focus': 'Horizontale Entwicklung', 
          'grow_in_current_position': 'In aktueller Position wachsen',
          'development_review_required': 'Entwicklungsreview erforderlich',
        };

        const categoryDisplayName = categoryDisplayNames[potential.category] || potential.category;

        // Create notification for the employee
        await Notification.create({
          user_id: potential.user_id,
          type: 'potential_assessment_hr_approved',
          title: 'HR Potenzialbewertung abgeschlossen',
          message: `${hrUserName} hat eine HR Potenzialbewertung für das Jahr ${potential.year} abgeschlossen (${categoryDisplayName}).`,
          target_role: 'employee',
          data: {
            hr_user_id: req.user?.user_id,
            hr_user_name: hrUserName,
            potential_id: parseInt(potential_id),
            year: potential.year,
            category: potential.category,
            category_display_name: categoryDisplayName,
          },
        });
      }
    } catch (error) {
      console.error('[POTENTIAL CONTROLLER] Failed to send approval notification:', error);
      // Don't fail the request if notification fails
    }
  });

  res.status(200).json({ success: true });
});

/**
 * Get available categories for assessment type
 * @route GET /api/v1/potentials/categories/:assessment_type
 * @access Private
 */
export const getAvailableCategories = asyncHandler(async (req, res, next) => {
  const { assessment_type } = req.params;

  if (
    !Object.values(PotentialAssessmentType).includes(
      assessment_type as PotentialAssessmentType
    )
  ) {
    return next(
      new ErrorResponse(`Invalid assessment type '${assessment_type}'`, 400)
    );
  }

  const categories =
    assessment_type === PotentialAssessmentType.SELF_ASSESSMENT
      ? [
          PotentialCategory.VERTICAL_DEVELOPMENT_FOCUS,
          PotentialCategory.HORIZONTAL_DEVELOPMENT_FOCUS,
          PotentialCategory.GROW_IN_CURRENT_POSITION,
        ]
      : Object.values(PotentialCategory);

  res.status(200).json({ categories });
});

/**
 * Get potential assessment statistics
 * @route GET /api/v1/potentials/stats/:year
 * @access Private
 */
export const getPotentialStats = asyncHandler(async (req, res, next) => {
  const { year } = req.params;
  const { company_id } = req.query;

  try {
    let stats;

    if (company_id) {
      // Use raw SQL query for company-specific stats
      const query = `
        SELECT 
          p.category,
          p.assessment_type,
          p.status,
          COUNT(p.potential_id) as count
        FROM potentials p
        INNER JOIN users u ON p.user_id = u.user_id
        WHERE p.year = :year AND u.company_id = :company_id
        GROUP BY p.category, p.assessment_type, p.status
      `;
      
      stats = await Potential.sequelize!.query(query, {
        replacements: { 
          year: parseInt(year), 
          company_id: parseInt(company_id as string) 
        },
        type: QueryTypes.SELECT,
      });
    } else {
      // Use raw SQL query for general stats
      const query = `
        SELECT 
          category,
          assessment_type,
          status,
          COUNT(potential_id) as count
        FROM potentials
        WHERE year = :year
        GROUP BY category, assessment_type, status
      `;
      
      stats = await Potential.sequelize!.query(query, {
        replacements: { year: parseInt(year) },
        type: QueryTypes.SELECT,
      });
    }

    res.status(200).json({ year: parseInt(year), stats });
  } catch (error) {
    console.error('Error fetching potential stats:', error);
    return next(new ErrorResponse('Failed to fetch potential statistics', 500));
  }
});
