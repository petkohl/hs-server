import { JobApplication } from 'database/models/recruiting/job_application';
import { JobPosting } from 'database/models/recruiting/job_posting';
import { JobPostingViewedCandidates } from 'database/models/recruiting/job_posting_viewed_candidates';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import { Op, Sequelize } from 'sequelize';
import ErrorResponse from 'utils/errorResponse';

/**
 * Get candidates (applications) for a specific job posting
 * @route GET /api/v1/recruiting/:job_posting_id/candidates
 * @access Private (HR only)
 */
export const getJobPostingCandidates = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;
  const { sortBy = 'created_at', sortOrder = 'desc' } = req.query;

  // Verify HR has access to this job posting
  const jobPosting = await JobPosting.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      [Op.or]: [
        { hr_manager_id: user.user_id },
        ...(user.company_id ? [{ company_id: user.company_id }] : []),
      ],
    },
  });

  if (!jobPosting) {
    return next(
      new ErrorResponse(
        `Job posting with id ${job_posting_id} not found or access denied`,
        404
      )
    );
  }

  // Build sort order
  const order: any[] = [];
  if (sortBy === 'name') {
    order.push([{ model: User, as: 'user' }, 'first_name', sortOrder]);
    order.push([{ model: User, as: 'user' }, 'last_name', sortOrder]);
  } else if (sortBy === 'priority') {
    // Sort by priority: null values last, then by priority value
    // Use Sequelize.literal for NULLS LAST support
    if (sortOrder === 'asc') {
      order.push([Sequelize.literal('priority ASC NULLS LAST')]);
    } else {
      order.push([Sequelize.literal('priority DESC NULLS LAST')]);
    }
    // Secondary sort by sort_order ASC for same priority (lower number = higher position)
    // Fallback to created_at if sort_order is null
    order.push([Sequelize.literal('COALESCE(sort_order, 999999) ASC')]);
    order.push(['created_at', 'asc']);
  } else if (sortBy === 'created_at') {
    order.push(['created_at', sortOrder]);
  } else {
    order.push([sortBy as string, sortOrder]);
  }

  const applications = await JobApplication.findAll({
    where: {
      job_posting_id: parseInt(job_posting_id),
      status: 'liked', // Only show active applications
    },
    include: [
      {
        model: User,
        as: 'user',
        attributes: [
          'user_id',
          'first_name',
          'last_name',
          'email',
          'kind',
          'area',
        ],
        required: true,
      },
    ],
    order,
  });

  // Save/update viewed application count for this HR user (similar to markAllAsRead in notifications)
  const applicationCount = applications.length;
  const [viewedRecord] = await JobPostingViewedCandidates.findOrCreate({
    where: {
      job_posting_id: parseInt(job_posting_id),
      hr_user_id: user.user_id,
    },
    defaults: {
      job_posting_id: parseInt(job_posting_id),
      hr_user_id: user.user_id,
      viewed_application_count: applicationCount,
      viewed_at: new Date(),
    },
  });

  // Update the record if it already existed
  if (viewedRecord.viewed_application_count !== applicationCount) {
    await viewedRecord.update({
      viewed_application_count: applicationCount,
      viewed_at: new Date(),
    });
  }

  res.status(200).json({
    success: true,
    count: applications.length,
    data: applications,
  });
});

/**
 * Update priority and sort_order of a job application
 * @route PUT /api/v1/recruiting/applications/:job_application_id/priority
 * @access Private (HR only)
 */
export const updateApplicationPriority = asyncHandler(
  async (req, res, next) => {
    const { job_application_id } = req.params;
    const { user } = req;
    const { priority, sort_order } = req.body;

    // Validate priority value
    if (
      priority !== null &&
      priority !== undefined &&
      (priority < 1 || priority > 3)
    ) {
      return next(new ErrorResponse('Priority must be 1, 2, 3, or null', 400));
    }

    // Find the application
    const application = await JobApplication.findOne({
      where: {
        job_application_id: parseInt(job_application_id),
        status: 'liked', // Only allow updating priority for active applications
      },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (!application) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found`,
          404
        )
      );
    }

    // Verify HR has access to this job posting
    const jobPosting = application.job_posting;
    if (
      jobPosting.hr_manager_id !== user.user_id &&
      jobPosting.company_id !== user.company_id
    ) {
      return next(new ErrorResponse('Access denied to this job posting', 403));
    }

    // Prepare update data
    const updateData: any = {};
    if (priority !== undefined) {
      updateData.priority = priority === null ? null : priority;
    }
    if (sort_order !== undefined) {
      updateData.sort_order = sort_order === null ? null : sort_order;
    }

    // Update priority and/or sort_order
    await application.update(updateData);

    // Fetch updated application with user data
    const updatedApplication = await JobApplication.findByPk(
      parseInt(job_application_id),
      {
        include: [
          {
            model: User,
            as: 'user',
            attributes: [
              'user_id',
              'first_name',
              'last_name',
              'email',
              'kind',
              'area',
            ],
            required: true,
          },
        ],
      }
    );

    res.status(200).json({
      success: true,
      data: updatedApplication,
    });
  }
);

/**
 * Bulk update sort_order for multiple applications
 * @route PUT /api/v1/recruiting/applications/sort-order
 * @access Private (HR only)
 */
export const updateApplicationsSortOrder = asyncHandler(
  async (req, res, next) => {
    const { user } = req;
    const { updates } = req.body; // Array of { job_application_id, sort_order }

    if (!Array.isArray(updates) || updates.length === 0) {
      return next(
        new ErrorResponse(
          'Updates array is required and must not be empty',
          400
        )
      );
    }

    // Validate all updates
    for (const update of updates) {
      if (!update.job_application_id || update.sort_order === undefined) {
        return next(
          new ErrorResponse(
            'Each update must have job_application_id and sort_order',
            400
          )
        );
      }
    }

    // Get all applications to verify access
    const applicationIds = updates.map((u) => parseInt(u.job_application_id));
    const applications = await JobApplication.findAll({
      where: {
        job_application_id: applicationIds,
        status: 'liked',
      },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (applications.length !== applicationIds.length) {
      return next(new ErrorResponse('Some applications were not found', 404));
    }

    // Verify HR has access to all job postings
    for (const application of applications) {
      const jobPosting = application.job_posting;
      if (
        jobPosting.hr_manager_id !== user.user_id &&
        jobPosting.company_id !== user.company_id
      ) {
        return next(
          new ErrorResponse('Access denied to one or more job postings', 403)
        );
      }
    }

    // Update all applications
    const updatePromises = updates.map((update) =>
      JobApplication.update(
        { sort_order: update.sort_order === null ? null : update.sort_order },
        { where: { job_application_id: parseInt(update.job_application_id) } }
      )
    );

    await Promise.all(updatePromises);

    res.status(200).json({
      success: true,
      message: 'Sort order updated successfully',
      count: updates.length,
    });
  }
);
