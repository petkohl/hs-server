import {
  sequelize,
  TrainingCertificate,
  TrainingChapter,
  TrainingContent,
  TrainingContentProgress,
  TrainingModule,
  TrainingProgress,
  User,
} from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get all training modules
 * @route GET /api/v1/online-training/modules
 * @access Private (HR only for creation, all users for viewing)
 */
export const getTrainingModules = asyncHandler(async (req, res, next) => {
  const { is_active, category, search } = req.query;
  const user = req.user;

  const whereClause: any = {};

  if (is_active !== undefined) {
    whereClause.is_active = is_active === 'true';
  } else {
    // Default: only show active modules for non-HR users
    const currentRole = (req.session as any).currentRole;
    if (currentRole !== 'hr') {
      whereClause.is_active = true;
    }
  }

  if (category) {
    whereClause.category = category as string;
  }

  if (search) {
    whereClause[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const modules = await TrainingModule.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: TrainingChapter,
        as: 'chapters',
        include: [
          {
            model: TrainingContent,
            as: 'content',
          },
        ],
        order: [['order_index', 'ASC']],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: modules.length,
    data: modules,
  });
});

/**
 * Get single training module by ID
 * @route GET /api/v1/online-training/modules/:module_id
 * @access Private
 */
export const getTrainingModule = asyncHandler(async (req, res, next) => {
  const { module_id } = req.params;
  const user = req.user;

  const module = await TrainingModule.findByPk(module_id, {
    include: [
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: TrainingChapter,
        as: 'chapters',
        include: [
          {
            model: TrainingContent,
            as: 'content',
            order: [['order_index', 'ASC']],
          },
        ],
        order: [['order_index', 'ASC']],
      },
      // Include user progress if viewing as employee
      ...((req.session as any).currentRole !== 'hr'
        ? [
            {
              model: TrainingProgress,
              as: 'progress',
              where: { user_id: user?.user_id },
              required: false,
            },
          ]
        : []),
    ],
  });

  if (!module) {
    return next(
      new ErrorResponse(`Training module not found with id ${module_id}`, 404)
    );
  }

  // Check if module is active for non-HR users
  const currentRole = (req.session as any).currentRole;
  if (currentRole !== 'hr' && !module.is_active) {
    return next(new ErrorResponse('Training module is not available', 403));
  }

  res.status(200).json({
    success: true,
    data: module,
  });
});

/**
 * Create training module
 * @route POST /api/v1/online-training/modules
 * @access Private (HR only)
 */
export const createTrainingModule = asyncHandler(async (req, res, next) => {
  const user = req.user;
  const currentRole = (req.session as any).currentRole;

  if (currentRole !== 'hr') {
    return next(
      new ErrorResponse('Not authorized to create training modules', 403)
    );
  }

  const {
    title,
    description,
    thumbnail_url,
    estimated_duration_minutes,
    is_active,
    is_mandatory,
    category,
    chapters,
  } = req.body;

  const transaction = await sequelize.transaction();

  try {
    const module = await TrainingModule.create(
      {
        title,
        description,
        thumbnail_url,
        estimated_duration_minutes,
        is_active: is_active !== undefined ? is_active : true,
        is_mandatory: is_mandatory || false,
        category,
        created_by_user_id: user.user_id,
      },
      { transaction }
    );

    // Create chapters if provided
    if (chapters && Array.isArray(chapters)) {
      for (const [chapterIndex, chapter] of chapters.entries()) {
        const createdChapter = await TrainingChapter.create(
          {
            training_module_id: module.training_module_id,
            title: chapter.title,
            description: chapter.description,
            order_index: chapter.order_index ?? chapterIndex,
            estimated_duration_minutes: chapter.estimated_duration_minutes,
          },
          { transaction }
        );

        // Create content for chapter
        if (chapter.content && Array.isArray(chapter.content)) {
          for (const [contentIndex, content] of chapter.content.entries()) {
            await TrainingContent.create(
              {
                training_chapter_id: createdChapter.training_chapter_id,
                content_type: content.content_type,
                title: content.title,
                content: content.content,
                video_url: content.video_url,
                video_provider: content.video_provider,
                image_url: content.image_url,
                document_url: content.document_url,
                order_index: content.order_index ?? contentIndex,
                duration_seconds: content.duration_seconds,
              },
              { transaction }
            );
          }
        }
      }
    }

    await transaction.commit();

    // Fetch complete module with relations
    const completeModule = await TrainingModule.findByPk(
      module.training_module_id,
      {
        include: [
          {
            model: User,
            as: 'createdBy',
            attributes: ['user_id', 'first_name', 'last_name', 'email'],
          },
          {
            model: TrainingChapter,
            as: 'chapters',
            include: [
              {
                model: TrainingContent,
                as: 'content',
              },
            ],
            order: [['order_index', 'ASC']],
          },
        ],
      }
    );

    res.status(201).json({
      success: true,
      data: completeModule,
    });
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
});

/**
 * Update training module
 * @route PUT /api/v1/online-training/modules/:module_id
 * @access Private (HR only)
 */
export const updateTrainingModule = asyncHandler(async (req, res, next) => {
  const { module_id } = req.params;
  const user = req.user;
  const currentRole = (req.session as any).currentRole;

  if (currentRole !== 'hr') {
    return next(
      new ErrorResponse('Not authorized to update training modules', 403)
    );
  }

  const module = await TrainingModule.findByPk(module_id);

  if (!module) {
    return next(
      new ErrorResponse(`Training module not found with id ${module_id}`, 404)
    );
  }

  const {
    title,
    description,
    thumbnail_url,
    estimated_duration_minutes,
    is_active,
    is_mandatory,
    category,
  } = req.body;

  await module.update({
    title,
    description,
    thumbnail_url,
    estimated_duration_minutes,
    is_active,
    is_mandatory,
    category,
  });

  const updatedModule = await TrainingModule.findByPk(module_id, {
    include: [
      {
        model: User,
        as: 'createdBy',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: TrainingChapter,
        as: 'chapters',
        include: [
          {
            model: TrainingContent,
            as: 'content',
          },
        ],
        order: [['order_index', 'ASC']],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedModule,
  });
});

/**
 * Delete training module
 * @route DELETE /api/v1/online-training/modules/:module_id
 * @access Private (HR only)
 */
export const deleteTrainingModule = asyncHandler(async (req, res, next) => {
  const { module_id } = req.params;
  const user = req.user;
  const currentRole = (req.session as any).currentRole;

  if (currentRole !== 'hr') {
    return next(
      new ErrorResponse('Not authorized to delete training modules', 403)
    );
  }

  const module = await TrainingModule.findByPk(module_id);

  if (!module) {
    return next(
      new ErrorResponse(`Training module not found with id ${module_id}`, 404)
    );
  }

  await module.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Get user progress for a training module
 * @route GET /api/v1/online-training/modules/:module_id/progress
 * @access Private
 */
export const getTrainingProgress = asyncHandler(async (req, res, next) => {
  const { module_id } = req.params;
  const user = req.user;

  if (!user) {
    return next(new ErrorResponse('Not authenticated', 401));
  }

  let progress = await TrainingProgress.findOne({
    where: {
      training_module_id: module_id,
      user_id: user.user_id,
    },
    include: [
      {
        model: TrainingChapter,
        as: 'trainingChapter',
      },
      {
        model: TrainingContent,
        as: 'trainingContent',
      },
    ],
  });

  // Create progress if it doesn't exist
  if (!progress) {
    progress = await TrainingProgress.create({
      training_module_id: parseInt(module_id),
      user_id: user.user_id,
      progress_percentage: 0,
    });
  }

  // Get content progress for all chapters in this module
  const chapters = await TrainingChapter.findAll({
    where: { training_module_id: module_id },
    attributes: ['training_chapter_id'],
  });

  const chapterIds = chapters.map((c) => c.training_chapter_id);

  const contentProgress = await TrainingContentProgress.findAll({
    where: {
      user_id: user.user_id,
    },
    include: [
      {
        model: TrainingContent,
        as: 'trainingContent',
        where: {
          training_chapter_id: {
            [Op.in]: chapterIds,
          },
        },
        required: true,
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: {
      progress,
      contentProgress,
    },
  });
});

/**
 * Update training progress
 * @route PUT /api/v1/online-training/progress
 * @access Private
 */
export const updateTrainingProgress = asyncHandler(async (req, res, next) => {
  const user = req.user;

  if (!user) {
    return next(new ErrorResponse('Not authenticated', 401));
  }

  const {
    training_module_id,
    training_chapter_id,
    training_content_id,
    progress_percentage,
    video_progress_seconds,
    is_completed,
  } = req.body;

  const transaction = await sequelize.transaction();

  try {
    // Update or create module progress
    let moduleProgress = await TrainingProgress.findOne({
      where: {
        training_module_id,
        user_id: user.user_id,
      },
      transaction,
    });

    if (!moduleProgress) {
      moduleProgress = await TrainingProgress.create(
        {
          training_module_id,
          user_id: user.user_id,
          training_chapter_id,
          training_content_id,
          progress_percentage: progress_percentage || 0,
          started_at: new Date(),
        },
        { transaction }
      );
    } else {
      await moduleProgress.update(
        {
          training_chapter_id,
          training_content_id,
          progress_percentage:
            progress_percentage ?? moduleProgress.progress_percentage,
          last_accessed_at: new Date(),
          completed_at:
            progress_percentage === 100
              ? new Date()
              : moduleProgress.completed_at,
        },
        { transaction }
      );
    }

    // Update content progress if content_id provided
    if (training_content_id) {
      let contentProgress = await TrainingContentProgress.findOne({
        where: {
          training_content_id,
          user_id: user.user_id,
        },
        transaction,
      });

      if (!contentProgress) {
        contentProgress = await TrainingContentProgress.create(
          {
            training_content_id,
            user_id: user.user_id,
            is_completed: is_completed || false,
            video_progress_seconds: video_progress_seconds || null,
          },
          { transaction }
        );
      } else {
        await contentProgress.update(
          {
            is_completed: is_completed ?? contentProgress.is_completed,
            video_progress_seconds:
              video_progress_seconds ?? contentProgress.video_progress_seconds,
            completed_at: is_completed
              ? new Date()
              : contentProgress.completed_at,
          },
          { transaction }
        );
      }
    }

    // Check if training is completed (100%) and create certificate if it doesn't exist
    if (progress_percentage === 100) {
      const existingCertificate = await TrainingCertificate.findOne({
        where: {
          training_module_id,
          user_id: user.user_id,
        },
        transaction,
      });

      if (!existingCertificate) {
        // Certificate will be generated by a background job or on-demand
        // For now, we just create the record
        await TrainingCertificate.create(
          {
            training_module_id,
            user_id: user.user_id,
            certificate_url: null, // Will be set when certificate is generated
          },
          { transaction }
        );
      }
    }

    await transaction.commit();

    res.status(200).json({
      success: true,
      data: moduleProgress,
    });
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
});

/**
 * Get certificate for a training module
 * @route GET /api/v1/online-training/modules/:module_id/certificate
 * @access Private
 */
export const getTrainingCertificate = asyncHandler(async (req, res, next) => {
  const { module_id } = req.params;
  const user = req.user;

  if (!user) {
    return next(new ErrorResponse('Not authenticated', 401));
  }

  // Check if training is completed
  const progress = await TrainingProgress.findOne({
    where: {
      training_module_id: parseInt(module_id),
      user_id: user.user_id,
    },
  });

  if (!progress || progress.progress_percentage < 100) {
    return next(new ErrorResponse('Training not completed', 400));
  }

  // Get or create certificate
  let certificate = await TrainingCertificate.findOne({
    where: {
      training_module_id: parseInt(module_id),
      user_id: user.user_id,
    },
    include: [
      {
        model: TrainingModule,
        as: 'trainingModule',
      },
    ],
  });

  if (!certificate) {
    certificate = await TrainingCertificate.create({
      training_module_id: parseInt(module_id),
      user_id: user.user_id,
      certificate_url: null,
    });
  }

  res.status(200).json({
    success: true,
    data: certificate,
  });
});
