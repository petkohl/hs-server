import { Request, Response } from 'express';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';

import { Notification } from '../../database/models/notification';
import { PerformanceImprovementPlan } from '../../database/models/performance_improvement_plan';
import { User } from '../../database/models/user';

// Get all PIPs for a user (as employee or supervisor)
export const getUserPIPs = asyncHandler(async (req: Request, res: Response) => {
  const { user_id } = req.params;

  const pips = await PerformanceImprovementPlan.findAll({
    where: {
      [Op.or]: [{ employee_id: user_id }, { supervisor_id: user_id }],
    },
    include: [
      {
        model: User,
        as: 'employee',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  res.json(pips);
});

// Get single PIP
export const getPIP = asyncHandler(async (req: Request, res: Response) => {
  const { pip_id } = req.params;

  const pip = await PerformanceImprovementPlan.findByPk(pip_id, {
    include: [
      {
        model: User,
        as: 'employee',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
  });

  if (!pip) {
    return res.status(404).json({ error: 'PIP not found' });
  }

  res.json(pip);
});

// Create new PIP
export const createPIP = asyncHandler(async (req: Request, res: Response) => {
  const {
    employee_id,
    supervisor_id,
    department,
    start_date,
    end_date,
    background,
    performance_deficits,
    improvement_goals,
    support_measures,
    consequences,
  } = req.body;

  // Calculate duration in days
  const start = new Date(start_date);
  const end = new Date(end_date);
  const duration_days = Math.ceil(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );

  const pip = await PerformanceImprovementPlan.create({
    employee_id,
    supervisor_id,
    department,
    start_date: start,
    end_date: end,
    duration_days,
    background,
    performance_deficits,
    improvement_goals,
    support_measures,
    consequences,
    status: 'DRAFT',
  });

  // Notify HR/BP about new PIP
  const employee = await User.findByPk(pip.user_id);
  if (employee && employee.manager_id) {
    const supervisor = await User.findByPk(employee.manager_id);
    if (supervisor) {
      await Notification.create({
        user_id: supervisor.user_id,
        type: 'pip_created',
        title: 'Neuer Performance Improvement Plan erstellt',
        message: `Ein Performance Improvement Plan wurde für ${employee.first_name} ${employee.last_name} erstellt.`,
        target_role: 'hr',
        data: {
          pip_id: pip.pip_id,
          employee_id: employee.user_id,
          employee_name: `${employee.first_name} ${employee.last_name}`,
        },
      });
    }
  }

  const createdPIP = await PerformanceImprovementPlan.findByPk(pip.pip_id, {
    include: [
      {
        model: User,
        as: 'employee',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
  });

  res.status(201).json(createdPIP);
});

// Update PIP
export const updatePIP = asyncHandler(async (req: Request, res: Response) => {
  const { pip_id } = req.params;
  const updateData = req.body;

  const pip = await PerformanceImprovementPlan.findByPk(pip_id);

  if (!pip) {
    return res.status(404).json({ error: 'PIP not found' });
  }

  // If dates are updated, recalculate duration
  if (updateData.start_date || updateData.end_date) {
    const start = updateData.start_date
      ? new Date(updateData.start_date)
      : new Date(pip.start_date);
    const end = updateData.end_date
      ? new Date(updateData.end_date)
      : new Date(pip.end_date);
    updateData.duration_days = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  await pip.update(updateData);

  const updatedPIP = await PerformanceImprovementPlan.findByPk(pip_id, {
    include: [
      {
        model: User,
        as: 'employee',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
  });

  res.json(updatedPIP);
});

// Sign PIP (employee, supervisor, or HR)
export const signPIP = asyncHandler(async (req: Request, res: Response) => {
  const { pip_id } = req.params;
  const { signature_type } = req.body; // 'employee', 'supervisor', 'hr'

  const pip = await PerformanceImprovementPlan.findByPk(pip_id);

  if (!pip) {
    return res.status(404).json({ error: 'PIP not found' });
  }

  const updateData: any = {};
  updateData[`${signature_type}_signature_date`] = new Date();

  // If all signatures are complete, activate the PIP
  const updatedPIP = await pip.update(updateData);

  if (
    updatedPIP.employee_signature_date &&
    updatedPIP.supervisor_signature_date
  ) {
    await pip.update({ status: 'ACTIVE' });
  }

  const signedPIP = await PerformanceImprovementPlan.findByPk(pip_id, {
    include: [
      {
        model: User,
        as: 'employee',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
  });

  res.json(signedPIP);
});

// Complete PIP
export const completePIP = asyncHandler(async (req: Request, res: Response) => {
  const { pip_id } = req.params;
  const { completion_status, final_review_date, measurement_criteria } =
    req.body;

  const pip = await PerformanceImprovementPlan.findByPk(pip_id);

  if (!pip) {
    return res.status(404).json({ error: 'PIP not found' });
  }

  await pip.update({
    status: completion_status, // 'COMPLETED' or 'TERMINATED'
    final_review_date: final_review_date
      ? new Date(final_review_date)
      : new Date(),
    measurement_criteria,
  });

  const completedPIP = await PerformanceImprovementPlan.findByPk(pip_id, {
    include: [
      {
        model: User,
        as: 'employee',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
  });

  res.json(completedPIP);
});

// Delete PIP
export const deletePIP = asyncHandler(async (req: Request, res: Response) => {
  const { pip_id } = req.params;

  const pip = await PerformanceImprovementPlan.findByPk(pip_id);

  if (!pip) {
    return res.status(404).json({ error: 'PIP not found' });
  }

  await pip.destroy();

  res.json({ message: 'PIP deleted successfully' });
});
