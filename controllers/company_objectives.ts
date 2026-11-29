import { CompanyObjective } from 'database/models';
import { Op } from 'sequelize';

import { sequelize } from '../database/models';
import asyncHandler from '../middleware/async';
import ErrorResponse from '../utils/errorResponse';

/**
 * Get all company objectives (global + company-specific)
 * @route GET /api/v1/company-objectives
 * @access Private
 */
export const getCompanyObjectives = asyncHandler(async (req, res, next) => {
  const { year, company_id, category } = req.query;

  const whereClause: any = {};

  if (year) {
    whereClause.year = parseInt(year as string);
  }

  if (category) {
    whereClause.category = category as string;
  }

  // If company_id is provided, get both global and company-specific objectives
  if (company_id) {
    whereClause[Op.or] = [
      { company_id: 0 }, // Global objectives (company_id: 0)
      { company_id: parseInt(company_id as string) }, // Company-specific objectives
    ];
  } else {
    // If no company_id, only return global objectives
    whereClause.company_id = 0;
  }

  const objectives = await CompanyObjective.findAll({
    where: whereClause,
    order: [
      ['category', 'ASC'],
      ['sort_order', 'ASC'],
      ['title', 'ASC'],
    ],
  });

  res.status(200).json(objectives);
});

/**
 * Get company objectives by year
 * @route GET /api/v1/company-objectives/:year
 * @access Private
 */
export const getCompanyObjectivesByYear = asyncHandler(
  async (req, res, next) => {
    const { year } = req.params;
    const { company_id } = req.query;

    const whereClause: any = {
      year: parseInt(year),
      is_active: true,
    };

    // If company_id is provided, get both global and company-specific objectives
    if (company_id) {
      whereClause[Op.or] = [
        { company_id: 0 }, // Global objectives (company_id: 0)
        { company_id: parseInt(company_id as string) }, // Company-specific objectives
      ];
    } else {
      // If no company_id, only return global objectives
      whereClause.company_id = 0;
    }

    const objectives = await CompanyObjective.findAll({
      where: whereClause,
      order: [
        ['category', 'ASC'],
        ['sort_order', 'ASC'],
        ['title', 'ASC'],
      ],
    });

    if (!objectives || objectives.length === 0) {
      return next(
        new ErrorResponse(`No objectives found for year ${year}`, 404)
      );
    }

    res.status(200).json(objectives);
  }
);

/**
 * Get company objectives grouped by categories
 * @route GET /api/v1/company-objectives/:year/categories
 * @access Private
 */
export const getCompanyObjectivesByCategories = asyncHandler(
  async (req, res, next) => {
    const { year } = req.params;
    const { company_id } = req.query;

    const whereClause: any = {
      year: parseInt(year),
      is_active: true,
    };

    // If company_id is provided, get both global and company-specific objectives
    if (company_id) {
      whereClause[Op.or] = [
        { company_id: 0 }, // Global objectives (company_id: 0)
        { company_id: parseInt(company_id as string) }, // Company-specific objectives
      ];
    } else {
      // If no company_id, only return global objectives
      whereClause.company_id = 0;
    }

    const objectives = await CompanyObjective.findAll({
      where: whereClause,
      order: [
        ['category', 'ASC'],
        ['sort_order', 'ASC'],
        ['title', 'ASC'],
      ],
    });

    if (!objectives || objectives.length === 0) {
      return next(
        new ErrorResponse(`No objectives found for year ${year}`, 404)
      );
    }

    // Group objectives by category
    const objectivesByCategory = objectives.reduce(
      (acc, objective) => {
        if (!acc[objective.category]) {
          acc[objective.category] = [];
        }
        acc[objective.category].push(objective);
        return acc;
      },
      {} as Record<string, CompanyObjective[]>
    );

    res.status(200).json(objectivesByCategory);
  }
);

/**
 * Get a specific objective
 * @route GET /api/v1/company-objectives/objective/:objective_id
 * @access Private
 */
export const getCompanyObjective = asyncHandler(async (req, res, next) => {
  const { objective_id } = req.params;

  const objective = await CompanyObjective.findByPk(objective_id);

  if (!objective) {
    return next(new ErrorResponse('Company objective not found', 404));
  }

  res.status(200).json(objective);
});

/**
 * Create a new objective (for global or company-specific)
 * @route POST /api/v1/company-objectives
 * @access HR/Admin
 */
export const createCompanyObjective = asyncHandler(async (req, res, next) => {
  const {
    company_id,
    year,
    category,
    title,
    description,
    targets,
    timeframe,
    is_active = true,
    sort_order,
  } = req.body;

  // Check for duplicate objective (same company, year, category, title)
  const existingObjective = await CompanyObjective.findOne({
    where: {
      company_id: company_id || 0, // Default to 0 for global objectives
      year,
      category,
      title,
    },
  });

  if (existingObjective) {
    return next(
      new ErrorResponse(
        'An objective with this title already exists for this company, year, and category',
        400
      )
    );
  }

  const objective = await CompanyObjective.create({
    company_id: company_id || 0, // Default to 0 for global objectives
    year,
    category,
    title,
    description,
    targets,
    timeframe,
    is_active,
    sort_order,
  });

  res.status(201).json({ success: true, data: objective });
});

/**
 * Update an objective
 * @route PUT /api/v1/company-objectives/:objective_id
 * @access HR/Admin
 */
export const updateCompanyObjective = asyncHandler(async (req, res, next) => {
  const { objective_id } = req.params;
  const {
    company_id,
    year,
    category,
    title,
    description,
    targets,
    timeframe,
    is_active,
    sort_order,
  } = req.body;

  // Check if objective exists
  const existingObjective = await CompanyObjective.findByPk(objective_id);
  if (!existingObjective) {
    return next(new ErrorResponse('Company objective not found', 404));
  }

  // Check for duplicate if title/category/year changed
  if (
    title &&
    (title !== existingObjective.title ||
      category !== existingObjective.category ||
      year !== existingObjective.year)
  ) {
    const duplicateObjective = await CompanyObjective.findOne({
      where: {
        company_id: company_id || 0, // Default to 0 for global objectives
        year: year || existingObjective.year,
        category: category || existingObjective.category,
        title,
        objective_id: { [Op.ne]: parseInt(objective_id) }, // Exclude current objective
      },
    });

    if (duplicateObjective) {
      return next(
        new ErrorResponse(
          'An objective with this title already exists for this company, year, and category',
          400
        )
      );
    }
  }

  const [updatedRowsCount] = await CompanyObjective.update(
    {
      company_id:
        company_id !== undefined
          ? company_id || 0 // Default to 0 for global objectives
          : existingObjective.company_id,
      year: year || existingObjective.year,
      category: category || existingObjective.category,
      title: title || existingObjective.title,
      description:
        description !== undefined ? description : existingObjective.description,
      targets: targets !== undefined ? targets : existingObjective.targets,
      timeframe:
        timeframe !== undefined ? timeframe : existingObjective.timeframe,
      is_active:
        is_active !== undefined ? is_active : existingObjective.is_active,
      sort_order:
        sort_order !== undefined ? sort_order : existingObjective.sort_order,
    },
    {
      where: { objective_id: parseInt(objective_id) },
    }
  );

  if (updatedRowsCount === 0) {
    return next(
      new ErrorResponse('Company objective could not be updated', 400)
    );
  }

  res.status(200).json({ success: true });
});

/**
 * Delete an objective
 * @route DELETE /api/v1/company-objectives/:objective_id
 * @access HR/Admin
 */
export const deleteCompanyObjective = asyncHandler(async (req, res, next) => {
  const { objective_id } = req.params;

  const deletedRowsCount = await CompanyObjective.destroy({
    where: { objective_id: parseInt(objective_id) },
  });

  if (deletedRowsCount === 0) {
    return next(new ErrorResponse('Company objective not found', 404));
  }

  res.status(200).json({ success: true });
});
