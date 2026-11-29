import { Avatar } from 'database/models/avatar';
import { errors as formidableErrors, IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';

import {
  deleteFileFromBucket,
  getFileFromBucket,
  sendFileToBucket,
} from '../helpers/s3';
import asyncHandler from '../middleware/async';
import ErrorResponse from '../utils/errorResponse';

/**
 * Get user avatar
 * @route GET /static/avatar/:filename
 * @access HR
 */

export const getAvatar = asyncHandler(async (req, res) => {
  const { filename } = req.params;

  const avatarDir = path.join(
    path.dirname(new URL(import.meta.url).pathname),
    '..',
    'static',
    'avatar'
  );
  const avatarPath = path.join(avatarDir, filename);

  try {
    // Wenn schon lokal vorhanden, direkt schicken
    if (fs.existsSync(avatarPath)) {
      return res.sendFile(avatarPath);
    }

    // Ansonsten aus S3 holen
    const s3Response = await getFileFromBucket(filename);
    const body = s3Response.Body;

    // Sicherstellen, dass das Zielverzeichnis existiert
    await fs.promises.mkdir(avatarDir, { recursive: true });

    // 1) Wenn Body schon ein Readable-Stream ist
    if (body instanceof Readable) {
      const writeStream = fs.createWriteStream(avatarPath);
      body.pipe(writeStream);
      writeStream.on('finish', () => {
        res.sendFile(avatarPath);
      });
      return;
    }

    // 2) Sonst: Buffer | Uint8Array | Blob → in Buffer konvertieren
    let buffer: Buffer;
    if (Buffer.isBuffer(body)) {
      buffer = body;
    } else if (body instanceof Uint8Array) {
      buffer = Buffer.from(body);
    } else if ('arrayBuffer' in (body as Blob)) {
      const arrayBuf = await (body as Blob).arrayBuffer();
      buffer = Buffer.from(arrayBuf);
    } else {
      throw new Error('Unsupported S3 body type');
    }

    // Buffer in Datei schreiben und senden
    await fs.promises.writeFile(avatarPath, buffer);
    res.sendFile(avatarPath);
  } catch (error) {
    console.error('Error in getAvatar:', error);
    res.status(500).send('Internal server error');
  }
});

/**
 * Update user avatar
 * @route PUT /api/v1/user/avatar
 * @access HR
 */
export const updateAvatar = asyncHandler(async (req, res, next) => {
  const { user_id } = req.user;
  const updates = req.body;

  try {
    await Avatar.update(updates, { where: { user_id } });
  } catch (error) {
    console.log(error.message);
    next(new ErrorResponse(`Bad Request`, 400, 'bad_request'));
  }

  res.status(200).json({ success: true });
});

/**
 * Update avatar image
 * @route PUT /api/v1/user/avatar-image
 * @access HR
 */

export const updateAvatarImage = asyncHandler(async (req, res, next) => {
  const { user_id, avatar: oldAvatar } = req.user;

  let cancelUploads = false;
  const form = new IncomingForm({
    maxFiles: 1,
    maxFileSize: 1024 * 1024 * 2, // 2 MB
    keepExtensions: true,
    uploadDir: path.join(import.meta.dirname, '..', 'uploads'),
    filter: ({ mimetype }) => {
      const valid = mimetype?.startsWith('image/') && !mimetype.includes('xml'); // keine SVGs
      if (!valid) {
        cancelUploads = true;
        throw new formidableErrors.FormidableError('invalid type', 0, 400);
      }
      return !cancelUploads;
    },
  });

  // Parse wirft jetzt direkt oder liefert [fields, files]
  const [fields, files] = await form.parse(req);
  const file = Array.isArray(files['image'])
    ? files['image'][0]
    : files['image'];
  const { filepath, newFilename: filename } = file;

  try {
    // 1) Hochladen zum S3
    await sendFileToBucket(filepath, filename);
    // 2) Lokale temporäre Datei löschen
    fs.unlinkSync(filepath);

    // 3) DB-Update
    await Avatar.update({ filename }, { where: { user_id } });

    // 4) Altes Avatar-Bild löschen (sofern kein externes Mock-URL)
    if (oldAvatar?.filename && !oldAvatar.filename.startsWith('http')) {
      await deleteFileFromBucket(oldAvatar.filename);
    }

    // 5) Erfolg
    res.status(200).json({ filename });
  } catch (error: any) {
    console.error('Error in updateAvatarImage:', error);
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
 * Delete user avatar image
 * @route DELETE /api/v1/user/avatar-image
 * @access HR
 */
export const deleteAvatarImage = asyncHandler(async (req, res, next) => {
  const { user_id, avatar } = req.user;

  try {
    await deleteFileFromBucket(avatar.filename);
    await Avatar.update(
      { filename: null, type: 'initials' },
      { where: { user_id } }
    );
  } catch (error) {
    console.log(error.message);
    next(new ErrorResponse(`Bad Request`, 400, 'bad_request'));
  }

  res.status(200).json({ success: true });
});
