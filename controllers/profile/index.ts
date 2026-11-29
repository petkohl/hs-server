import { Avatar } from 'database/models/avatar';
import { Company } from 'database/models/company';
import { Profile } from 'database/models/profile/profile.js';
import { Skill } from 'database/models/profile/skill';
import { User } from 'database/models/user.js';
import { errors as formidableErrors, IncomingForm } from 'formidable';
import fs from 'fs';
import {
  deleteFileFromBucket,
  getFileFromBucket,
  sendFileToBucket,
  streamS3Response,
} from 'helpers/s3';
import asyncHandler from 'middleware/async';
import path from 'path';
import { Op } from 'sequelize';
import { Readable } from 'stream';
import ErrorResponse from 'utils/errorResponse';

export * from './cv/index.ts';
export * from './goals.ts';
export * from './interests.ts';
export * from './keywords.ts';
export * from './languages.ts';
export * from './links.ts';
export * from './skills.ts';

/**
 *Get single profile
 *@route GET /api/v1/profile/:user_id
 *@access HR/Admin
 */
export const getProfile = asyncHandler(async (req, res, next) => {
  let { user_id } = req.user; // the logged in user

  // in case the user wants to see a different profile
  if (req.params.user_id) {
    user_id = parseInt(req.params.user_id);
  }

  const user = await User.findOne({
    where: { user_id },
    attributes: ['user_id', 'email', 'first_name', 'last_name', 'gender', 'level', 'area', 'structure_code'],
    include: [
      {
        model: Avatar,
        attributes: ['filename', 'initials', 'user_color'],
      },
      {
        model: Company,
        attributes: ['company_id', 'name', 'presentation'],
      },
      {
        model: Profile,
        attributes: [
          'profile_id',
          'pdf_position_preference',
          'has_profile_pdf',
          'pdf_filename',
        ],
      },
    ],
  });

  if (!user) {
    return next(new ErrorResponse('Profile could not be found', 404));
  }
  res.status(200).json(user);
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const { user_id } = req.user; // the logged in user
  const { pdf_position_preference } = req.body;
  try {
    await Profile.update({ pdf_position_preference }, { where: { user_id } });
    res.status(200).json({ success: true });
  } catch (error) {
    console.log(error);
    next(new ErrorResponse(`Error updating profile`, 500));
  }
});

/**
 *Query persons
 *@route GET /api/v1/persons/query/:encodedQueryString
 *@access HR/Admin
 */
export const queryProfiles = asyncHandler(async (req, res, next) => {
  const { company_id } = req.user.company;
  const queryString = Buffer.from(
    req.params.encodedQueryString,
    'base64'
  ).toString('binary');

  if (queryString === '') {
    return res.status(200).json([]);
  }

  const profiles = await User.findAll({
    where: {
      company_id,
    },
    include: [
      {
        model: Profile,
        where: {
          [Op.or]: [
            {
              first_name: {
                [Op.like]: `%${queryString}%`,
              },
            },
            {
              last_name: {
                [Op.like]: `%${queryString}%`,
              },
            },
          ],
        },
      },
    ],
  });

  if (!profiles) {
    return next(new ErrorResponse('Persons could not be found', 400));
  }
  res.status(200).json(profiles);
});

/**
 *Get user profile PDF (required via app.js)
 *@route GET /static/profile_pdf/:filename
 *@access HR
 */
export const getProfilePdf = asyncHandler(async (req, res) => {
  const { filename } = req.params;
  const profilePdfDir = path.join(
    path.dirname(new URL(import.meta.url).pathname),
    '..',
    '..',
    'static',
    'profile_pdf'
  );
  const profilePdfPath = path.join(profilePdfDir, filename);

  // Wenn schon lokal gespeichert, direkt ausliefern
  if (fs.existsSync(profilePdfPath)) {
    return res.sendFile(profilePdfPath);
  }

  // Sonst aus S3 holen
  const s3Response = await getFileFromBucket(filename);
  const body = s3Response.Body;

  // PDF-Header setzen
  res.setHeader('Content-Type', 'application/pdf');

  // 1) Wenn Body schon ein Node-Stream ist, direkt pipe()
  if (body instanceof Readable) {
    // Erst lokal speichern, dann ausliefern
    const writeStream = fs.createWriteStream(profilePdfPath);
    body.pipe(writeStream);
    writeStream.on('finish', () => res.sendFile(profilePdfPath));
    return;
  }

  // 2) Andernfalls: Blob | Uint8Array | Buffer → Buffer
  let buffer: Buffer;
  if (Buffer.isBuffer(body)) {
    buffer = body;
  } else if (body instanceof Uint8Array) {
    buffer = Buffer.from(body);
  } else if ('arrayBuffer' in (body as Blob)) {
    // Blob & SdkStreamMixin
    const arrayBuf = await (body as Blob).arrayBuffer();
    buffer = Buffer.from(arrayBuf);
  } else {
    throw new Error('Unsupported S3 body type');
  }

  // Lokal speichern und ausliefern
  await fs.promises.mkdir(profilePdfDir, { recursive: true });
  await fs.promises.writeFile(profilePdfPath, buffer);
  res.sendFile(profilePdfPath);
});

export const uploadProfilePdf = asyncHandler(async (req, res, next) => {
  const { profile_id, pdf_filename: pdf_filename_old } = req.user.profile;

  let cancelUploads = false;
  const form = new IncomingForm({
    maxFiles: 1,
    maxFileSize: 1024 * 1024 * 5, // 5 MB
    keepExtensions: true,
    uploadDir: `${import.meta.dirname}/../../uploads`,
    filter: function ({ mimetype }) {
      const is_valid = mimetype && mimetype.includes('pdf'); // only pdf files
      if (!is_valid) {
        next(
          new formidableErrors.FormidableError(
            'Invalid file type. Only PDF allowed.',
            0,
            400
          )
        );
        cancelUploads = true; //cancel after the first invalid file
      }
      return is_valid && !cancelUploads;
    },
  });
  const [fields, files] = await form.parse(req);
  const { filepath, newFilename: pdf_filename } = files['profile_pdf'][0];

  try {
    await sendFileToBucket(filepath, pdf_filename); // upload to S3
    fs.unlinkSync(filepath); // remove local copy
    await Profile.update(
      { pdf_filename, has_profile_pdf: true },
      { where: { profile_id } }
    ); // write db
    if (pdf_filename_old) {
      await deleteFileFromBucket(pdf_filename_old); // delete old avatar from S3
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.log(error.message);
    next(new ErrorResponse(`Bad Request`, 400, 'bad_request'));
  }
});

// TODO: JL check if this works (got rid of try catch)
// if it works do it the same way above
export const deleteProfilePdf = asyncHandler(async (req, res, next) => {
  const { profile_id, pdf_filename } = req.user.profile;

  try {
    await deleteFileFromBucket(pdf_filename);
    await Profile.update(
      { pdf_filename: null, has_profile_pdf: false },
      { where: { profile_id } }
    ); // write db

    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Error in deleteProfilePdf:', error.message);
    return next(
      new ErrorResponse(
        error.message || 'Could not delete profile PDF',
        500,
        'error_deleting_profile_pdf'
      )
    );
  }
});

// //@desc Delete a person
// //@route DELETE /api/v1/persons/:person_id
// //@access Private/Admin
// exports.deletePerson = asyncHandler(async (req, res, next) => {
//   console.log(req.user);
//   // Delete person
//   const person = await Person.destroy({
//     where: { person_id: req.params.person_id },
//   });
//   if (!person) {
//     return next(new ErrorResponse('Person could not be deleted', 401));
//   }

//   res.status(200).json({});
// });
