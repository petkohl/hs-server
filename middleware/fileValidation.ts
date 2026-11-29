import { NextFunction, Request, Response } from 'express';
import ErrorResponse from 'utils/errorResponse';

interface FileValidationOptions {
  allowedMimeTypes?: string[];
  maxFiles?: number;
  maxFileSize?: number; // in bytes
}

const defaultOptions: FileValidationOptions = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedMimeTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/gif',
    'text/plain',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
  maxFiles: 10,
};

export const validateFiles = (options: FileValidationOptions = {}) => {
  const config = { ...defaultOptions, ...options };

  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // This middleware will be called after formidable processes the files
      // The actual validation will happen in the controller
      req.fileValidationConfig = config;
      next();
    } catch (error) {
      next(new ErrorResponse('File validation failed', 400));
    }
  };
};

export const validateFileInController = (
  file: any,
  config: FileValidationOptions = defaultOptions
): void => {
  // Check file size
  if (file.size > config.maxFileSize!) {
    throw new ErrorResponse(
      `File size exceeds limit of ${config.maxFileSize! / (1024 * 1024)}MB`,
      400,
      'file_too_large'
    );
  }

  // Check MIME type
  if (!config.allowedMimeTypes!.includes(file.mimetype)) {
    throw new ErrorResponse(
      `File type ${file.mimetype} is not allowed`,
      400,
      'invalid_file_type'
    );
  }

  // Check for potentially dangerous file extensions
  const dangerousExtensions = ['.exe', '.bat', '.cmd', '.com', '.pif', '.scr'];
  const fileExtension = file.originalFilename
    ? file.originalFilename
        .toLowerCase()
        .substring(file.originalFilename.lastIndexOf('.'))
    : '';

  if (dangerousExtensions.includes(fileExtension)) {
    throw new ErrorResponse(
      'Potentially dangerous file type detected',
      400,
      'dangerous_file_type'
    );
  }
};

// Extend Request interface to include fileValidationConfig
declare module 'express-serve-static-core' {
  interface Request {
    fileValidationConfig?: FileValidationOptions;
  }
}
