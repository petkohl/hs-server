import { sequelize } from 'database/models/index.ts';
import { Link } from 'database/models/profile/link';
import { Profile } from 'database/models/profile/profile';
import { Profile_Link } from 'database/models/profile/profile_link';
import asyncHandler from 'middleware/async.ts';
import ErrorResponse from 'utils/errorResponse.ts';

//@desc Get available links
//@route GET /api/v1/profile/available-links
//@access Public
export const getAvailableLinks = asyncHandler(async (req, res, next) => {
  const links = await Link.findAll();
  res.status(200).json(links);
});

// TODO
//@desc Get links
//@route GET /api/v1/profile/links
//@access Public
export const getLinks = asyncHandler(async (req, res, next) => {
  let profile_id = parseInt(req.params.profile_id); // looking at someone else's profile
  if (!profile_id) profile_id = req.user.profile.profile_id; // default to own profile

  const links = await Link.findAll({
    include: [
      {
        model: Profile_Link,
        where: { profile_id },
        attributes: ['url', 'profile_link_id'],
      },
    ],
    order: [['profile_links', 'created_at', 'ASC']],
    // order: [[Profile_SocialMedia, 'created_at', 'ASC']],
    // TODO: JL find out why model reference is not possible here.
    // has to do with alias in profile_socialmedia model
  });
  // order: [
  //   [
  //     { model: ProfileSocialMedia, as: 'profiles_socialmedia' },
  //     'created_at',
  //     'ASC',
  //   ],
  // ],
  res.status(200).json(links);
});

//@desc Create or associate language
//@route POST /api/v1/profile/link
//@access Private
export const setLink = asyncHandler(async (req, res, next) => {
  const { profile_id } = req.user.profile;
  const { link_id, url } = req.body;

  try {
    await sequelize.transaction(async (transaction) => {
      const profile = await Profile.scope('lookup').findOne({
        where: { profile_id },
        transaction,
      });

      const link = await Link.findOne({
        where: { link_id },
        transaction,
      });
      if (!link) {
        return next(new ErrorResponse('link not found', 404, 'link_not_found'));
      }

      // TODO check if link is valid
      await profile.addLink(link, {
        through: { url },
        transaction,
      });
      // await profile.$add('link', link, { through: { url }, transaction });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    console.log(error.message);
    return next(new ErrorResponse('Bad Request', 400, 'bad_request'));
  }
});

//@desc Remove link association and delete link if not needed anymore
//@route DELETE /api/v1/profile/link/:link_id
//@access Private
export const deleteLink = asyncHandler(async (req, res, next) => {
  const { profile_link_id } = req.params;

  try {
    await sequelize.transaction(async (t) => {
      const association = await Profile_Link.findOne({
        where: { profile_link_id },
        transaction: t,
      });
      if (!association) {
        throw new Error('No such language in profile');
      }

      await association.destroy({ transaction: t });
    });
    res.status(200).json({ success: true });
  } catch (error) {
    return next(new ErrorResponse(error, 400));
  }
});
