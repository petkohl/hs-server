import { TrainingContent, User } from 'database/models';
import { errors as formidableErrors, IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';

import { sendFileToBucket } from '../../helpers/s3';
import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Upload video for training content
 * @route POST /api/v1/online-training/video/upload
 * @access Private (HR only)
 */
export const uploadTrainingVideo = asyncHandler(async (req, res, next) => {
  const user = req.user;
  const currentRole = (req.session as any).currentRole;

  if (currentRole !== 'hr') {
    return next(new ErrorResponse('Not authorized to upload videos', 403));
  }

  const form = new IncomingForm({
    maxFiles: 1,
    maxFileSize: 500 * 1024 * 1024, // 500 MB for videos
    keepExtensions: true,
    uploadDir: path.join(
      import.meta.dirname,
      '..',
      '..',
      'uploads',
      'training-videos'
    ),
    filter: ({ mimetype }) => {
      const allowedTypes = [
        'video/mp4',
        'video/webm',
        'video/ogg',
        'video/quicktime',
        'video/x-msvideo', // AVI
        'video/x-matroska', // MKV
      ];
      const valid = mimetype && allowedTypes.includes(mimetype);
      if (!valid) {
        throw new formidableErrors.FormidableError(
          'Invalid video file type',
          0,
          400
        );
      }
      return valid;
    },
  });

  // Ensure upload directory exists
  const uploadDir = path.join(
    import.meta.dirname,
    '..',
    '..',
    'uploads',
    'training-videos'
  );
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const [fields, files] = await form.parse(req);
  const uploadedFile = Array.isArray(files['video'])
    ? files['video'][0]
    : files['video'];

  if (!uploadedFile) {
    return next(new ErrorResponse('No video file uploaded', 400));
  }

  const { filepath, newFilename: filename, mimetype, size } = uploadedFile;

  try {
    // Upload to S3
    const s3Key = `training-videos/${filename}`;
    await sendFileToBucket(filepath, s3Key);

    // Remove local copy
    fs.unlinkSync(filepath);

    // Return the S3 URL or key
    const videoUrl = `${process.env.S3_BUCKET_URL || ''}/${s3Key}`;

    res.status(200).json({
      success: true,
      data: {
        video_url: videoUrl,
        filename,
        size,
        mimetype,
        s3_key: s3Key,
      },
    });
  } catch (error: any) {
    console.error('Error uploading training video:', error);
    // Clean up local file if it exists
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
    next(
      new ErrorResponse(
        error.message || 'Error uploading video',
        error.statusCode || 500,
        error.code || 'upload_error'
      )
    );
  }
});
