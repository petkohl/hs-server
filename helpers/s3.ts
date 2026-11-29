import {
  DeleteObjectCommand,
  DeleteObjectCommandInput,
  DeleteObjectCommandOutput,
  GetObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import {
  AWS_ACCESS_KEY,
  AWS_BUCKET_NAME,
  AWS_BUCKET_REGION,
  AWS_SECRET_KEY,
} from 'config/secrets';
import { Response } from 'express';
import fs from 'fs';
import ErrorResponse from 'utils/errorResponse';

const bucketName = AWS_BUCKET_NAME;
const region = AWS_BUCKET_REGION;
const accessKeyId = AWS_ACCESS_KEY;
const secretAccessKey = AWS_SECRET_KEY;

const s3 = new S3Client({
  region: region,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

export const getFileFromBucket = async function getFileFromBucket(
  fileName: string
) {
  const params = {
    Bucket: bucketName,
    Key: fileName,
  };
  const command = new GetObjectCommand(params);

  try {
    const s3Response = await s3.send(command);
    return s3Response;
  } catch (error) {
    console.log(error.message);
    throw new ErrorResponse(`Error fetching data`, 400, 'error_fetching_data');
  }
};

export const sendFileToBucket = async function sendFileToBucket(
  filePath: string,
  fileName: string
) {
  const fileStream = fs.createReadStream(filePath);
  const params = {
    Bucket: bucketName,
    Body: fileStream,
    Key: fileName,
  };
  const upload = new Upload({ client: s3, params });
  try {
    return await upload.done();
  } catch (error) {
    console.log(error.message);
    throw new ErrorResponse(
      `Error uploading file`,
      400,
      'error_uploading_file'
    );
  }
};

export const deleteFileFromBucket = async (
  fileName: string
): Promise<DeleteObjectCommandOutput> => {
  const params: DeleteObjectCommandInput = {
    Bucket: bucketName,
    Key: fileName,
  };
  const command = new DeleteObjectCommand(params);

  try {
    const s3Response = await s3.send(command);
    return s3Response;
  } catch (error: any) {
    // Bei Fehlern werfen wir eine ErrorResponse, die im Controller gecatched wird
    throw new ErrorResponse(
      `Error deleting file from S3: ${error.message}`,
      500,
      'error_deleting_file'
    );
  }
};

/**
 * Helper function to stream S3 response to Express response
 * Handles different S3 response types consistently
 */
export const streamS3Response = (s3Response: any, res: Response): void => {
  if (
    s3Response.Body &&
    'pipe' in s3Response.Body &&
    typeof s3Response.Body.pipe === 'function'
  ) {
    // Stream the response
    (s3Response.Body as any).pipe(res);
  } else {
    // Fallback for different S3 response types
    res.send(s3Response.Body);
  }
};
