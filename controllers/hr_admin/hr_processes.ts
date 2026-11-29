import type { HRProcessType } from 'database/models/hr_admin/hr_process';

import { EmploymentData, HRProcess, Notification, User } from 'database/models';
import { Company } from 'database/models/company';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';
import {
  getProcessTypeDisplayName,
  processTypeInitiators,
  processTypeNotifications,
} from '../../utils/hrProcessWorkflow';

/**
 * Get HR processes for a user
 * @route GET /api/v1/hr-admin/hr-processes
 * @route GET /api/v1/hr-admin/hr-processes/:user_id
 * @access Private (Employee can see own, HR can see all)
 */
export const getHRProcesses = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { process_type, status } = req.query;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine which user's processes to fetch
  const targetUserId = user_id ? parseInt(user_id) : requestingUserId;

  // Check permissions: user can only see own processes unless they are HR
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nicht berechtigt, diese Prozesse einzusehen', 403)
    );
  }

  const whereClause: any = {
    user_id: targetUserId,
  };

  if (process_type) {
    whereClause.process_type = process_type;
  }

  if (status) {
    whereClause.status = status;
  }

  const processes = await HRProcess.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
      {
        model: User,
        as: 'approved_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: processes.length,
    data: processes,
  });
});

/**
 * Get all HR processes (HR only)
 * @route GET /api/v1/hr-admin/hr-processes/all
 * @access Private (HR only)
 */
export const getAllHRProcesses = asyncHandler(async (req, res, next) => {
  const { process_type, status } = req.query;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann alle Prozesse einsehen', 403));
  }

  const whereClause: any = {};

  if (process_type) {
    whereClause.process_type = process_type;
  }

  if (status) {
    whereClause.status = status;
  }

  const processes = await HRProcess.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
      {
        model: User,
        as: 'approved_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: processes.length,
    data: processes,
  });
});

/**
 * Get single HR process
 * @route GET /api/v1/hr-admin/hr-processes/:process_id
 * @access Private
 */
export const getHRProcess = asyncHandler(async (req, res, next) => {
  const { process_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const process = await HRProcess.findByPk(process_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
      {
        model: User,
        as: 'approved_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  if (!process) {
    return next(new ErrorResponse('Prozess nicht gefunden', 404));
  }

  // Check permissions
  if (process.user_id !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nicht berechtigt, diesen Prozess einzusehen', 403)
    );
  }

  res.status(200).json({
    success: true,
    data: process,
  });
});

/**
 * Helper function to send notifications for HR processes
 */
async function sendProcessNotifications(
  process: HRProcess,
  action: 'approved' | 'rejected' | 'submitted'
): Promise<void> {
  try {
    const employee = await User.findByPk(process.user_id, {
      include: [{ model: Company, as: 'company' }],
    });

    if (!employee) return;

    const processConfig = processTypeNotifications[process.process_type];
    if (!processConfig) return;

    const processDisplayName = getProcessTypeDisplayName(process.process_type);
    const employeeName = `${employee.first_name} ${employee.last_name}`;
    const initiatedBy = await User.findByPk(process.initiated_by_user_id);
    const initiatorName = initiatedBy
      ? `${initiatedBy.first_name} ${initiatedBy.last_name}`
      : 'Unbekannt';

    const notifications: any[] = [];

    if (action === 'submitted') {
      // Notify roles that need to be informed
      for (const role of processConfig.roles) {
        if (role === 'hr') {
          // Notify all HR users in the company
          if (employee.company) {
            const hrUsers = await User.findAll({
              where: {
                company_id: employee.company.company_id,
                [Op.or]: [{ kind: 'hr' }, { current_login_type: 'hr' }],
              },
            });

            hrUsers.forEach((hrUser) => {
              notifications.push({
                user_id: hrUser.user_id,
                type: 'hr_process_submitted',
                title: 'Neuer HR-Prozess eingereicht',
                message: `${employeeName} hat einen Prozess "${processDisplayName}" eingereicht.`,
                target_role: 'hr',
                data: {
                  process_id: process.process_id,
                  process_type: process.process_type,
                  employee_id: process.user_id,
                  employee_name: employeeName,
                  initiator_id: process.initiated_by_user_id,
                  initiator_name: initiatorName,
                },
              });
            });
          }
        } else if (role === 'fk') {
          // Notify manager (Führungskraft)
          const employmentData = await EmploymentData.findOne({
            where: { user_id: process.user_id },
          });
          if (employmentData?.supervisor_user_id) {
            notifications.push({
              user_id: employmentData.supervisor_user_id,
              type: 'hr_process_submitted',
              title: 'Neuer HR-Prozess zur Freigabe',
              message: `${employeeName} hat einen Prozess "${processDisplayName}" eingereicht, der Ihre Freigabe benötigt.`,
              target_role: 'employee',
              data: {
                process_id: process.process_id,
                process_type: process.process_type,
                employee_id: process.user_id,
                employee_name: employeeName,
              },
            });
          }
        } else if (role === 'it') {
          // Notify IT users (simplified - notify all HR users for now)
          if (employee.company) {
            const hrUsers = await User.findAll({
              where: {
                company_id: employee.company.company_id,
                [Op.or]: [{ kind: 'hr' }, { current_login_type: 'hr' }],
              },
            });

            hrUsers.forEach((hrUser) => {
              notifications.push({
                user_id: hrUser.user_id,
                type: 'hr_process_submitted',
                title: 'IT-Anfrage: HR-Prozess',
                message: `${employeeName} hat einen IT-bezogenen Prozess "${processDisplayName}" eingereicht.`,
                target_role: 'hr',
                data: {
                  process_id: process.process_id,
                  process_type: process.process_type,
                  employee_id: process.user_id,
                  employee_name: employeeName,
                },
              });
            });
          }
        }
        // Note: 'payroll' and 'ma' notifications are handled separately
      }

      // Notify employee if they didn't initiate it
      if (process.initiated_by_user_id !== process.user_id) {
        notifications.push({
          user_id: process.user_id,
          type: 'hr_process_submitted',
          title: 'HR-Prozess erstellt',
          message: `${initiatorName} hat einen Prozess "${processDisplayName}" für Sie erstellt.`,
          target_role: 'employee',
          data: {
            process_id: process.process_id,
            process_type: process.process_type,
            initiator_id: process.initiated_by_user_id,
            initiator_name: initiatorName,
          },
        });
      }
    } else if (action === 'approved') {
      // Notify employee
      notifications.push({
        user_id: process.user_id,
        type: 'hr_process_approved',
        title: 'HR-Prozess genehmigt',
        message: `Ihr Prozess "${processDisplayName}" wurde genehmigt.`,
        target_role: 'employee',
        data: {
          process_id: process.process_id,
          process_type: process.process_type,
        },
      });
    } else if (action === 'rejected') {
      // Notify employee
      notifications.push({
        user_id: process.user_id,
        type: 'hr_process_rejected',
        title: 'HR-Prozess abgelehnt',
        message: `Ihr Prozess "${processDisplayName}" wurde abgelehnt.`,
        target_role: 'employee',
        data: {
          process_id: process.process_id,
          process_type: process.process_type,
          rejection_reason: process.rejection_reason,
        },
      });
    }

    if (notifications.length > 0) {
      await Notification.bulkCreate(notifications);
    }

    // Update notified_roles
    const notifiedRoles = processConfig.roles.filter(
      (role) => role !== 'payroll' && role !== 'ma'
    );
    process.notified_roles = notifiedRoles;
    await process.save();
  } catch (error) {
    console.error('[HR PROCESS] Failed to send notifications:', error);
    // Don't fail the request if notification fails
  }
}

/**
 * Create HR process
 * @route POST /api/v1/hr-admin/hr-processes
 * @access Private (Employee can create for themselves, HR can create for anyone)
 */
export const createHRProcess = asyncHandler(async (req, res, next) => {
  const {
    user_id,
    process_type,
    process_data,
    start_date,
    end_date,
    details,
    notes,
  } = req.body;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine target user_id
  const targetUserId = user_id || requestingUserId;

  // Check permissions:
  // - Employees can only create processes for themselves
  // - HR can create processes for anyone
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse(
        'Sie können nur Prozesse für sich selbst erstellen',
        403
      )
    );
  }

  // Validate process type exists in workflow config
  const processConfig = processTypeNotifications[process_type as HRProcessType];
  if (!processConfig) {
    return next(
      new ErrorResponse(`Ungültiger Prozess-Typ: ${process_type}`, 400)
    );
  }

  // Check if user has permission to initiate this process type
  const initiatorConfig = processTypeInitiators[process_type as HRProcessType];
  if (!initiatorConfig) {
    return next(
      new ErrorResponse(`Ungültiger Prozess-Typ: ${process_type}`, 400)
    );
  }

  const isHR = requestingUser?.kind === 'hr';
  const isEmployee = !isHR;

  // Check permissions based on initiator config
  if (initiatorConfig === 'hr' && isEmployee) {
    return next(
      new ErrorResponse('Dieser Prozess kann nur von HR erstellt werden', 403)
    );
  }

  if (
    initiatorConfig === 'employee' &&
    isHR &&
    targetUserId !== requestingUserId
  ) {
    // HR kann auch employee-Prozesse für andere erstellen, wenn sie HR sind
    // Aber normalerweise sollten Mitarbeiter ihre eigenen Prozesse erstellen
    // Wir erlauben es HR trotzdem für Flexibilität
  }

  const process = await HRProcess.create({
    user_id: targetUserId,
    process_type,
    status: 'draft',
    process_data,
    start_date: start_date ? new Date(start_date) : undefined,
    end_date: end_date ? new Date(end_date) : undefined,
    details,
    notes,
    initiated_by_user_id: requestingUserId,
    notified_roles: [],
  });

  const createdProcess = await HRProcess.findByPk(process.process_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: createdProcess,
  });
});

/**
 * Update HR process
 * @route PUT /api/v1/hr-admin/hr-processes/:process_id
 * @access Private (HR only)
 */
export const updateHRProcess = asyncHandler(async (req, res, next) => {
  const { process_id } = req.params;
  const { process_data, status } = req.body;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const process = await HRProcess.findByPk(process_id);

  if (!process) {
    return next(new ErrorResponse('Prozess nicht gefunden', 404));
  }

  // Only HR can update processes
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Prozesse bearbeiten', 403));
  }

  // Update fields
  if (process_data !== undefined) process.process_data = process_data;
  if (status !== undefined) {
    process.status = status;
    if (status === 'approved') {
      process.approved_by_user_id = requestingUserId;
      process.approval_date = new Date();
    }
  }

  await process.save();

  const updatedProcess = await HRProcess.findByPk(process.process_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
      {
        model: User,
        as: 'approved_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedProcess,
  });
});

/**
 * Submit HR process (draft -> pending)
 * @route POST /api/v1/hr-admin/hr-processes/:process_id/submit
 * @access Private (HR only)
 */
export const submitHRProcess = asyncHandler(async (req, res, next) => {
  const { process_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const process = await HRProcess.findByPk(process_id);

  if (!process) {
    return next(new ErrorResponse('Prozess nicht gefunden', 404));
  }

  // Only HR can submit processes
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Prozesse einreichen', 403));
  }

  if (process.status !== 'draft') {
    return next(
      new ErrorResponse('Nur Entwürfe können eingereicht werden', 400)
    );
  }

  process.status = 'pending';
  await process.save();

  // Send notifications to relevant roles
  setImmediate(async () => {
    await sendProcessNotifications(process, 'submitted');
  });

  const updatedProcess = await HRProcess.findByPk(process.process_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedProcess,
  });
});

/**
 * Approve HR process
 * @route POST /api/v1/hr-admin/hr-processes/:process_id/approve
 * @access Private (HR only)
 */
export const approveHRProcess = asyncHandler(async (req, res, next) => {
  const { process_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const process = await HRProcess.findByPk(process_id);

  if (!process) {
    return next(new ErrorResponse('Prozess nicht gefunden', 404));
  }

  // Only HR can approve processes
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Prozesse genehmigen', 403));
  }

  if (process.status !== 'pending') {
    return next(
      new ErrorResponse('Nur ausstehende Prozesse können genehmigt werden', 400)
    );
  }

  process.status = 'approved';
  process.approved_by_user_id = requestingUserId;
  process.approval_date = new Date();
  await process.save();

  // Send notification to employee
  setImmediate(async () => {
    await sendProcessNotifications(process, 'approved');
  });

  // TODO: Execute process-specific actions (e.g. update EmploymentData for transfer)

  const updatedProcess = await HRProcess.findByPk(process.process_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
      {
        model: User,
        as: 'approved_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedProcess,
  });
});

/**
 * Reject HR process
 * @route POST /api/v1/hr-admin/hr-processes/:process_id/reject
 * @access Private (HR only)
 */
export const rejectHRProcess = asyncHandler(async (req, res, next) => {
  const { process_id } = req.params;
  const { rejection_reason } = req.body;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const process = await HRProcess.findByPk(process_id);

  if (!process) {
    return next(new ErrorResponse('Prozess nicht gefunden', 404));
  }

  // Only HR can reject processes
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Prozesse ablehnen', 403));
  }

  if (process.status !== 'pending') {
    return next(
      new ErrorResponse('Nur ausstehende Prozesse können abgelehnt werden', 400)
    );
  }

  if (!rejection_reason) {
    return next(new ErrorResponse('Ablehnungsgrund ist erforderlich', 400));
  }

  process.status = 'rejected';
  process.rejection_reason = rejection_reason;
  await process.save();

  // Send notification to employee
  setImmediate(async () => {
    await sendProcessNotifications(process, 'rejected');
  });

  const updatedProcess = await HRProcess.findByPk(process.process_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'initiated_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedProcess,
  });
});

/**
 * Delete HR process
 * @route DELETE /api/v1/hr-admin/hr-processes/:process_id
 * @access Private (HR only, only drafts)
 */
export const deleteHRProcess = asyncHandler(async (req, res, next) => {
  const { process_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const process = await HRProcess.findByPk(process_id);

  if (!process) {
    return next(new ErrorResponse('Prozess nicht gefunden', 404));
  }

  // Only HR can delete processes
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Prozesse löschen', 403));
  }

  // Only drafts can be deleted
  if (process.status !== 'draft') {
    return next(new ErrorResponse('Nur Entwürfe können gelöscht werden', 400));
  }

  await process.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Export HR processes to payroll (for external payroll service)
 * @route GET /api/v1/hr-admin/hr-processes/payroll/export
 * @access Private (HR only)
 */
export const exportHRProcessesForPayroll = asyncHandler(
  async (req, res, next) => {
    const { start_date, end_date, process_types } = req.query;
    const requestingUserId = req.user!.user_id;
    const requestingUser = await User.findByPk(requestingUserId);

    if (requestingUser?.kind !== 'hr') {
      return next(
        new ErrorResponse('Nur HR kann Payroll-Export durchführen', 403)
      );
    }

    const whereClause: any = {
      payroll_exported: false,
      status: 'approved',
    };

    if (start_date) {
      whereClause.created_at = {
        [Op.gte]: new Date(start_date as string),
      };
    }

    if (end_date) {
      whereClause.created_at = {
        ...whereClause.created_at,
        [Op.lte]: new Date(end_date as string),
      };
    }

    if (process_types) {
      const types = Array.isArray(process_types)
        ? process_types
        : [process_types];
      whereClause.process_type = { [Op.in]: types };
    }

    // Filter processes that need payroll notification
    const processes = await HRProcess.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: [
            'user_id',
            'first_name',
            'last_name',
            'email',
            'employee_number',
          ],
        },
        {
          model: User,
          as: 'initiated_by',
          attributes: ['user_id', 'first_name', 'last_name'],
        },
        {
          model: User,
          as: 'approved_by',
          attributes: ['user_id', 'first_name', 'last_name'],
        },
      ],
      order: [['created_at', 'ASC']],
    });

    // Filter processes that require payroll notification
    const payrollProcesses = processes.filter((process) => {
      const config = processTypeNotifications[process.process_type];
      return config?.roles.includes('payroll') || false;
    });

    // Mark processes as exported
    if (payrollProcesses.length > 0) {
      await HRProcess.update(
        {
          payroll_exported: true,
          payroll_exported_at: new Date(),
        },
        {
          where: {
            process_id: {
              [Op.in]: payrollProcesses.map((p) => p.process_id),
            },
          },
        }
      );
    }

    // Format export data
    const exportData = payrollProcesses.map((process) => {
      const processDisplayName = getProcessTypeDisplayName(
        process.process_type
      );
      return {
        process_id: process.process_id,
        employee_id: process.user_id,
        employee_number: process.user?.employee_number,
        employee_name: `${process.user?.first_name} ${process.user?.last_name}`,
        employee_email: process.user?.email,
        process_type: process.process_type,
        process_type_display: processDisplayName,
        status: process.status,
        start_date: process.start_date,
        end_date: process.end_date,
        process_data: process.process_data,
        details: process.details,
        notes: process.notes,
        approved_by: process.approved_by
          ? `${process.approved_by.first_name} ${process.approved_by.last_name}`
          : null,
        approval_date: process.approval_date,
        created_at: process.created_at,
      };
    });

    res.status(200).json({
      success: true,
      count: exportData.length,
      exported_at: new Date(),
      data: exportData,
    });
  }
);
