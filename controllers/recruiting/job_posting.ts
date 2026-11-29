import { Company } from 'database/models/company';
import { Position } from 'database/models/position';
import { JobApplication } from 'database/models/recruiting/job_application';
import { JobBookmark } from 'database/models/recruiting/job_bookmark';
import { JobPosting } from 'database/models/recruiting/job_posting';
import { JobPostingViewedCandidates } from 'database/models/recruiting/job_posting_viewed_candidates';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import { Op, Sequelize } from 'sequelize';
import ErrorResponse from 'utils/errorResponse';
import { invalidateAllMatchedJobsCache } from './job_posting_matching';

/**
 * Get all job postings
 * @route GET /api/v1/job-postings
 * @access Private (Employee & HR)
 */
export const getJobPostings = asyncHandler(async (req, res, next) => {
  const { status, position_id, employment_type, location, page, limit, search } = req.query;
  const { user } = req;

  const whereClause: any = {};

  // Only show online job postings for employees, HR can see all
  const currentRole = (req.session as any).currentRole;
  if (currentRole === 'employee') {
    whereClause.status = 'online';
  } else if (status) {
    whereClause.status = status as string;
  }

  if (position_id) {
    whereClause.position_id = parseInt(position_id as string);
  }

  if (employment_type) {
    whereClause.employment_type = employment_type as string;
  }

  if (location) {
    whereClause.location = location as string;
  }

  // Search filter (if provided)
  if (search && typeof search === 'string' && search.trim()) {
    const searchTerm = search.trim();
    whereClause[Op.or] = [
      { title: { [Op.iLike]: `%${searchTerm}%` } },
      { description: { [Op.iLike]: `%${searchTerm}%` } },
      { requirements: { [Op.iLike]: `%${searchTerm}%` } },
    ];
  }

  // Pagination
  const pageNum = parseInt(page as string) || 1;
  const limitNum = parseInt(limit as string) || 50; // Default 50 items per page
  const offset = (pageNum - 1) * limitNum;

  // Get total count for pagination
  const totalCount = await JobPosting.count({ where: whereClause });

  // Get job postings with pagination
  const jobPostings = await JobPosting.findAll({
    where: whereClause,
    attributes: [
      'job_posting_id',
      'title',
      'description',
      'requirements',
      'status',
      'employment_type',
      'location',
      'city',
      'published_at',
      'created_at',
      'updated_at',
      'position_id',
      'company_id',
    ],
    include: [
      {
        model: Position,
        attributes: ['position_id', 'position_title'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
      {
        model: User,
        as: 'hr_manager',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
      {
        model: Company,
        attributes: ['company_id', 'name'],
        required: false,
      },
    ],
    order: [
      ['published_at', 'DESC'],
      ['created_at', 'DESC'],
    ],
    limit: limitNum,
    offset: offset,
  });

  res.status(200).json({
    success: true,
    count: jobPostings.length,
    total: totalCount,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(totalCount / limitNum),
    data: jobPostings,
  });
});

/**
 * Get a single job posting
 * @route GET /api/v1/job-postings/:job_posting_id
 * @access Private (Employee & HR)
 */
export const getJobPosting = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const currentRole = (req.session as any).currentRole;

  const whereClause: any = {
    job_posting_id: parseInt(job_posting_id),
  };

  // Employees can only see online job postings
  if (currentRole === 'employee') {
    whereClause.status = 'online';
  }

  const jobPosting = await JobPosting.findOne({
    where: whereClause,
    include: [
      {
        model: Position,
        attributes: ['position_id', 'position_title'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
    ],
  });

  if (!jobPosting) {
    return next(
      new ErrorResponse(`Job posting with id ${job_posting_id} not found`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: jobPosting,
  });
});

/**
 * Create a new job posting
 * @route POST /api/v1/job-postings
 * @access Private (HR only)
 */
export const createJobPosting = asyncHandler(async (req, res, next) => {
  const {
    position_id,
    title,
    description,
    requirements,
    location,
    employment_type,
    status,
    published_at,
    application_deadline,
  } = req.body;

  const { user } = req;

  // Validate required fields
  if (!position_id || !title) {
    return next(new ErrorResponse('position_id and title are required', 400));
  }

  // Check if position exists
  const position = await Position.findByPk(position_id);
  if (!position) {
    return next(
      new ErrorResponse(`Position with id ${position_id} not found`, 404)
    );
  }

  const jobPosting = await JobPosting.create({
    position_id,
    title,
    description,
    requirements,
    location,
    employment_type: employment_type || 'full_time',
    status: status || 'preparation',
    published_at: published_at || new Date(),
    application_deadline,
    created_by: user.user_id,
    hr_manager_id: user.user_id, // Set HR manager to the creator so it appears in managed list
    company_id: user.company_id || null, // Set company_id if available
  });

  const createdJobPosting = await JobPosting.findByPk(
    jobPosting.job_posting_id,
    {
      include: [
        {
          model: Position,
          attributes: ['position_id', 'position_title'],
        },
        {
          model: User,
          as: 'creator',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
          required: false,
        },
      ],
    }
  );

  // Invalidate matched jobs cache when new job posting is created
  invalidateAllMatchedJobsCache().catch(console.error);

  res.status(201).json({
    success: true,
    data: createdJobPosting,
  });
});

/**
 * Update a job posting
 * @route PUT /api/v1/job-postings/:job_posting_id
 * @access Private (HR only)
 */
export const updateJobPosting = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const {
    position_id,
    title,
    description,
    requirements,
    location,
    employment_type,
    status,
    published_at,
    application_deadline,
  } = req.body;

  const jobPosting = await JobPosting.findByPk(job_posting_id);

  if (!jobPosting) {
    return next(
      new ErrorResponse(`Job posting with id ${job_posting_id} not found`, 404)
    );
  }

  // Check if position exists if position_id is being updated
  if (position_id && position_id !== jobPosting.position_id) {
    const position = await Position.findByPk(position_id);
    if (!position) {
      return next(
        new ErrorResponse(`Position with id ${position_id} not found`, 404)
      );
    }
  }

  // Update fields
  if (position_id !== undefined) jobPosting.position_id = position_id;
  if (title !== undefined) jobPosting.title = title;
  if (description !== undefined) jobPosting.description = description;
  if (requirements !== undefined) jobPosting.requirements = requirements;
  if (location !== undefined) jobPosting.location = location;
  if (employment_type !== undefined)
    jobPosting.employment_type = employment_type;
  if (status !== undefined) jobPosting.status = status;
  if (published_at !== undefined) jobPosting.published_at = published_at;
  if (application_deadline !== undefined)
    jobPosting.application_deadline = application_deadline;

  await jobPosting.save();

  const updatedJobPosting = await JobPosting.findByPk(job_posting_id, {
    include: [
      {
        model: Position,
        attributes: ['position_id', 'position_title'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
    ],
  });

  // Invalidate matched jobs cache when job posting is updated
  invalidateAllMatchedJobsCache().catch(console.error);

  res.status(200).json({
    success: true,
    data: updatedJobPosting,
  });
});

/**
 * Delete a job posting
 * @route DELETE /api/v1/job-postings/:job_posting_id
 * @access Private (HR only)
 */
export const deleteJobPosting = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;

  const jobPosting = await JobPosting.findByPk(job_posting_id);

  if (!jobPosting) {
    return next(
      new ErrorResponse(`Job posting with id ${job_posting_id} not found`, 404)
    );
  }

  await jobPosting.destroy();

  // Invalidate matched jobs cache when job posting is deleted
  invalidateAllMatchedJobsCache().catch(console.error);

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Get managed job postings for HR user
 * Shows job postings where the HR user is assigned OR where company_id matches
 * @route GET /api/v1/recruiting/managed
 * @access Private (HR only)
 */
export const getManagedJobPostings = asyncHandler(async (req, res, next) => {
  const { status, position_id, employment_type, location, page, limit, search } = req.query;
  const { user } = req;

  // Note: allowHr middleware already ensures user is HR, so no need to check again

  const whereClause: any = {
    [Op.or]: [
      // Job postings where this HR user is assigned as hr_manager
      { hr_manager_id: user.user_id },
      // Job postings where company_id matches the HR user's company_id
      ...(user.company_id ? [{ company_id: user.company_id }] : []),
    ],
    // Exclude archived job postings by default (they should be in archive view)
    status: {
      [Op.ne]: 'archived',
    },
  };

  // Filter by status if provided (this will override the archived exclusion)
  if (status) {
    whereClause.status = status as string;
  }

  if (position_id) {
    whereClause.position_id = parseInt(position_id as string);
  }

  if (employment_type) {
    whereClause.employment_type = employment_type as string;
  }

  if (location) {
    whereClause.location = location as string;
  }

  // Search filter (if provided)
  if (search && typeof search === 'string' && search.trim()) {
    const searchTerm = search.trim();
    const searchConditions = [
      { title: { [Op.iLike]: `%${searchTerm}%` } },
      { description: { [Op.iLike]: `%${searchTerm}%` } },
      { requirements: { [Op.iLike]: `%${searchTerm}%` } },
    ];
    
    // Combine with existing Op.or if it exists
    if (whereClause[Op.or]) {
      whereClause[Op.and] = [
        { [Op.or]: whereClause[Op.or] },
        { [Op.or]: searchConditions },
      ];
      delete whereClause[Op.or];
    } else {
      whereClause[Op.or] = searchConditions;
    }
  }

  // Pagination
  const pageNum = parseInt(page as string) || 1;
  const limitNum = parseInt(limit as string) || 50; // Default 50 items per page
  const offset = (pageNum - 1) * limitNum;

  // Get total count for pagination
  const totalCount = await JobPosting.count({ where: whereClause });

  // Get job postings with pagination
  const jobPostings = await JobPosting.findAll({
    where: whereClause,
    attributes: [
      'job_posting_id',
      'title',
      'description',
      'requirements',
      'status',
      'employment_type',
      'location',
      'city',
      'published_at',
      'created_at',
      'updated_at',
      'position_id',
      'company_id',
      'hr_manager_id',
    ],
    include: [
      {
        model: Position,
        attributes: ['position_id', 'position_title'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
      {
        model: User,
        as: 'hr_manager',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
      {
        model: Company,
        attributes: ['company_id', 'name'],
        required: false,
      },
    ],
    order: [
      ['published_at', 'DESC'],
      ['created_at', 'DESC'],
    ],
    limit: limitNum,
    offset: offset,
  });

  // Add application_count, bookmark_count, and viewed_application_count to each job posting
  const jobPostingsWithCount = await Promise.all(
    jobPostings.map(async (jobPosting) => {
      try {
        const [applicationCount, bookmarkCount, viewedRecord] =
          await Promise.all([
            JobApplication.count({
              where: {
                job_posting_id: jobPosting.job_posting_id,
                status: 'liked',
              },
            }),
            JobBookmark.count({
              where: {
                job_posting_id: jobPosting.job_posting_id,
              },
            }),
            JobPostingViewedCandidates.findOne({
              where: {
                job_posting_id: jobPosting.job_posting_id,
                hr_user_id: user.user_id,
              },
            }),
          ]);
        return {
          ...jobPosting.toJSON(),
          application_count: applicationCount,
          bookmark_count: bookmarkCount,
          viewed_application_count: viewedRecord?.viewed_application_count || 0,
        };
      } catch (error) {
        // If tables don't exist yet, return 0
        return {
          ...jobPosting.toJSON(),
          application_count: 0,
          bookmark_count: 0,
          viewed_application_count: 0,
        };
      }
    })
  );

  res.status(200).json({
    success: true,
    count: jobPostingsWithCount.length,
    total: totalCount,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(totalCount / limitNum),
    data: jobPostingsWithCount,
  });
});
