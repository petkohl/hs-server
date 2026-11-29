import { Request, Response } from 'express';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

import { JobApplication } from '../../database/models/recruiting/job_application';
import { JobInterview } from '../../database/models/recruiting/job_interview';
import { JobPosting } from '../../database/models/recruiting/job_posting';

/**
 * Schedule an interview for a candidate
 * @route POST /api/v1/recruiting/applications/:job_application_id/interview
 * @access Private (HR only)
 */
export const scheduleInterview = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { job_application_id } = req.params;
    const { scheduled_at, interview_type, location, notes } = req.body;

    if (!scheduled_at) {
      return next(
        new ErrorResponse('Scheduled date and time is required', 400)
      );
    }

    // Validate interview_type
    const validInterviewTypes = ['phone', 'video', 'in_person'];
    if (interview_type && !validInterviewTypes.includes(interview_type)) {
      return next(
        new ErrorResponse(
          `Invalid interview type. Must be one of: ${validInterviewTypes.join(', ')}`,
          400
        )
      );
    }

    // Verify job application exists
    const jobApplication = await JobApplication.findOne({
      where: { job_application_id: parseInt(job_application_id) },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (!jobApplication) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found`,
          404
        )
      );
    }

    // Verify HR has access to this job posting
    const jobPosting = jobApplication.job_posting;
    if (
      jobPosting.hr_manager_id !== user.user_id &&
      jobPosting.company_id !== user.company_id
    ) {
      return next(new ErrorResponse('Access denied to this job posting', 403));
    }

    // Create interview
    const newInterview = await JobInterview.create({
      job_application_id: parseInt(job_application_id),
      scheduled_at: new Date(scheduled_at),
      interview_type: interview_type || 'in_person',
      location: location?.trim() || null,
      notes: notes?.trim() || null,
      status: 'scheduled',
      created_by: user.user_id,
    });

    // Fetch the created interview with associations
    const createdInterview = await JobInterview.findByPk(
      newInterview.interview_id,
      {
        include: [
          {
            model: JobApplication,
            as: 'job_application',
            required: false,
          },
        ],
      }
    );

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      data: createdInterview,
    });
  }
);

/**
 * Get interviews for a job application
 * @route GET /api/v1/recruiting/applications/:job_application_id/interviews
 * @access Private (HR only)
 */
export const getInterviewsForApplication = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { job_application_id } = req.params;

    // Verify job application exists
    const jobApplication = await JobApplication.findOne({
      where: { job_application_id: parseInt(job_application_id) },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (!jobApplication) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found`,
          404
        )
      );
    }

    // Verify HR has access to this job posting
    const jobPosting = jobApplication.job_posting;
    if (
      jobPosting.hr_manager_id !== user.user_id &&
      jobPosting.company_id !== user.company_id
    ) {
      return next(new ErrorResponse('Access denied to this job posting', 403));
    }

    // Get interviews
    const interviews = await JobInterview.findAll({
      where: { job_application_id: parseInt(job_application_id) },
      order: [['scheduled_at', 'ASC']],
      include: [
        {
          model: JobApplication,
          as: 'job_application',
          required: false,
        },
      ],
    });

    res.status(200).json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  }
);
