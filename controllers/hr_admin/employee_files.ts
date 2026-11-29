import { EmployeeFile, User } from 'database/models';
import type { EmployeeFileCategory } from 'database/models/hr_admin/employee_file';
import { errors as formidableErrors, IncomingForm } from 'formidable';
import fs from 'fs';
import { deleteFileFromBucket, sendFileToBucket } from 'helpers/s3';
import path from 'path';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get employee files for a user
 * @route GET /api/v1/hr-admin/employee-files
 * @route GET /api/v1/hr-admin/employee-files/:user_id
 * @access Private (Employee can see own, HR can see all)
 */
export const getEmployeeFiles = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { category } = req.query;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine which user's files to fetch
  const targetUserId = user_id ? parseInt(user_id) : requestingUserId;

  // Check permissions: user can only see own files unless they are HR
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nicht berechtigt, diese Dateien einzusehen', 403)
    );
  }

  const whereClause: any = {
    user_id: targetUserId,
  };

  if (category) {
    whereClause.category = category;
  }

  const files = await EmployeeFile.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'uploaded_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: files.length,
    data: files,
  });
});

/**
 * Get single employee file
 * @route GET /api/v1/hr-admin/employee-files/:file_id
 * @access Private
 */
export const getEmployeeFile = asyncHandler(async (req, res, next) => {
  const { file_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const file = await EmployeeFile.findByPk(file_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'uploaded_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  if (!file) {
    return next(new ErrorResponse('Datei nicht gefunden', 404));
  }

  // Check permissions
  if (file.user_id !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nicht berechtigt, diese Datei einzusehen', 403)
    );
  }

  res.status(200).json({
    success: true,
    data: file,
  });
});

/**
 * Upload and create employee file
 * @route POST /api/v1/hr-admin/employee-files/upload
 * @access Private (HR only for other users, Employee for own)
 */
export const uploadEmployeeFile = asyncHandler(async (req, res, next) => {
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  let cancelUploads = false;
  const form = new IncomingForm({
    maxFiles: 1,
    maxFileSize: 10 * 1024 * 1024, // 10 MB
    keepExtensions: true,
    uploadDir: path.join(import.meta.dirname, '..', '..', 'uploads'),
    filter: ({ mimetype }) => {
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'image/gif',
        'text/plain',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ];
      const valid = mimetype && allowedTypes.includes(mimetype);
      if (!valid) {
        cancelUploads = true;
        throw new formidableErrors.FormidableError('Invalid file type', 0, 400);
      }
      return !cancelUploads;
    },
  });

  const [fields, files] = await form.parse(req);
  const uploadedFile = Array.isArray(files['file'])
    ? files['file'][0]
    : files['file'];

  if (!uploadedFile) {
    return next(new ErrorResponse('No file uploaded', 400));
  }

  const { filepath, newFilename: filename, mimetype, size } = uploadedFile;

  // Extract fields and handle arrays (formidable may return arrays for single values)
  const user_id = Array.isArray(fields['user_id'])
    ? fields['user_id'][0]
    : fields['user_id'];
  const category = Array.isArray(fields['category'])
    ? fields['category'][0]
    : fields['category'];
  const document_type = Array.isArray(fields['document_type'])
    ? fields['document_type'][0]
    : fields['document_type'];
  const title = Array.isArray(fields['title'])
    ? fields['title'][0]
    : fields['title'];
  const description = Array.isArray(fields['description'])
    ? fields['description'][0]
    : fields['description'];
  const related_process_id = Array.isArray(fields['related_process_id'])
    ? fields['related_process_id'][0]
    : fields['related_process_id'];

  // Tags can be an array, handle both cases
  let tagsArray: string[] = [];
  if (fields['tags[]']) {
    tagsArray = Array.isArray(fields['tags[]'])
      ? fields['tags[]']
      : [fields['tags[]']];
  } else if (fields['tags']) {
    tagsArray = Array.isArray(fields['tags'])
      ? fields['tags']
      : [fields['tags']];
  }

  // Determine target user
  const targetUserId = user_id ? parseInt(user_id as string) : requestingUserId;

  // Check permissions: HR can create for anyone, employees only for themselves
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, Dateien für diesen Benutzer zu erstellen',
        403
      )
    );
  }

  try {
    // Upload to S3
    await sendFileToBucket(filepath, filename);
    // Remove local copy
    fs.unlinkSync(filepath);

    // Create database record
    const file = await EmployeeFile.create({
      user_id: targetUserId,
      category: category as EmployeeFileCategory,
      document_type: document_type ? (document_type as string) : undefined,
      title: title as string,
      file_path: filename,
      file_size: size,
      mime_type: mimetype,
      tags: tagsArray.filter((tag) => tag && typeof tag === 'string'),
      description: description ? (description as string) : undefined,
      related_process_id: related_process_id
        ? parseInt(related_process_id as string)
        : undefined,
      uploaded_by_user_id: requestingUserId,
    });

    const createdFile = await EmployeeFile.findByPk(file.file_id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
        {
          model: User,
          as: 'uploaded_by',
          attributes: ['user_id', 'first_name', 'last_name'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: createdFile,
    });
  } catch (error: any) {
    console.error('Error uploading employee file:', error);
    next(
      new ErrorResponse(
        error.message || 'Bad Request',
        error.statusCode || 400,
        error.code || 'bad_request'
      )
    );
  }
});

/**
 * Create employee file (metadata only, for existing files)
 * @route POST /api/v1/hr-admin/employee-files
 * @access Private (HR only for other users, Employee for own)
 */
export const createEmployeeFile = asyncHandler(async (req, res, next) => {
  const {
    user_id,
    category,
    document_type,
    title,
    file_path,
    file_size,
    mime_type,
    tags,
    description,
    related_process_id,
  } = req.body;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine target user
  const targetUserId = user_id || requestingUserId;

  // Check permissions: HR can create for anyone, employees only for themselves
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, Dateien für diesen Benutzer zu erstellen',
        403
      )
    );
  }

  const file = await EmployeeFile.create({
    user_id: targetUserId,
    category,
    document_type,
    title,
    file_path,
    file_size,
    mime_type,
    tags: tags || [],
    description,
    related_process_id,
    uploaded_by_user_id: requestingUserId,
  });

  const createdFile = await EmployeeFile.findByPk(file.file_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'uploaded_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: createdFile,
  });
});

/**
 * Update employee file
 * @route PUT /api/v1/hr-admin/employee-files/:file_id
 * @access Private (HR only)
 */
export const updateEmployeeFile = asyncHandler(async (req, res, next) => {
  const { file_id } = req.params;
  const { category, document_type, title, tags, description } = req.body;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const file = await EmployeeFile.findByPk(file_id);

  if (!file) {
    return next(new ErrorResponse('Datei nicht gefunden', 404));
  }

  // Only HR can update files
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Dateien bearbeiten', 403));
  }

  // Update fields
  if (category !== undefined) file.category = category;
  if (document_type !== undefined) file.document_type = document_type;
  if (title !== undefined) file.title = title;
  if (tags !== undefined) file.tags = tags;
  if (description !== undefined) file.description = description;

  await file.save();

  const updatedFile = await EmployeeFile.findByPk(file.file_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: User,
        as: 'uploaded_by',
        attributes: ['user_id', 'first_name', 'last_name'],
      },
    ],
  });

  res.status(200).json({
    success: true,
    data: updatedFile,
  });
});

/**
 * Delete employee file
 * @route DELETE /api/v1/hr-admin/employee-files/:file_id
 * @access Private (HR only)
 */
export const deleteEmployeeFile = asyncHandler(async (req, res, next) => {
  const { file_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const file = await EmployeeFile.findByPk(file_id);

  if (!file) {
    return next(new ErrorResponse('Datei nicht gefunden', 404));
  }

  // Only HR can delete files
  if (requestingUser?.kind !== 'hr') {
    return next(new ErrorResponse('Nur HR kann Dateien löschen', 403));
  }

  // Delete from S3 if file exists
  if (file.file_path && !file.file_path.startsWith('http')) {
    try {
      await deleteFileFromBucket(file.file_path);
    } catch (error) {
      console.error('Error deleting file from S3:', error);
      // Continue with DB deletion even if S3 deletion fails
    }
  }

  await file.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});
