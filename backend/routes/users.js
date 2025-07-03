import { Router } from 'express';
import createHttpError from 'http-errors';
import { User } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import { isObjectIdOrHexString } from 'mongoose';
import { queryImages } from './images.js';

var router = Router();

// sample to get all user info
router.get('/', async function (req, res, next) {
  const users = await User.find(); // just put this here for now to show calling api from tests works
  return res.send(users)
});

// get user information
router.get("/:userId", async (req, res, next) => {
  try {
    const userId = req.params.userId
    if (!isObjectIdOrHexString(userId)) {
      return next(createHttpError(404, `Invalid user id: ${userId}`))
    }
    const user = await User.findById(userId)
    if (!user) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`))
    }
    res.status(200).json(user);
  } catch (err) {
    return next(createHttpError(500, err.message));
  }
})

// get user's images
router.get("/:userId/images", async (req, res, next) => {
  return queryImages(req, res, next)
})

// get user's galleries
router.get("/:userId/galleries", async (req, res, next) => {
  return queryGalleries(req, res, next)
})

// get user's favorited images
router.get("/:userId/favorite-images", async (req, res, next) => {
  req.params.userIdFavourites = true;
  return queryImages(req, res, next)
})

// get user's favorited galleries
router.get("/:userId/favorite-galleries", async (req, res, next) => {
  req.params.userIdFavourites = true;
  return queryGalleries(req, res, next)
})


// get user's platform gallery images
router.get("/:userId/platform-images", async (req, res, next) => {
  req.params.inPlatformGallery = true;
  return queryImages(req, res, next)
})

// update user info
router.patch("/:userId", async (req, res, next) => {
  try {
    const { bio, image } = req.body;
    const userId = req.params.userId;
    if (!isObjectIdOrHexString(userId)) {
      return next(createHttpError(404, `Invalid image id: ${userId}`));
    }
    const user = await User.findById(userId);
    if (!user) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`));
    }
    if (bio) user.bio = bio;
    if (image) user.image = image;
    await user.save();
    res.status(200).json(user);
  } catch (err) {
    return next(createHttpError(500, err.message));
  }
})

// query group of galleries
// TODO: move to galleries routes
export const queryGalleries = async (req, res, next) => {
  try {
    const filter = {}
    const userId = req.params.userId
    const userIdFavourites = req.params.userIdFavourites
    if (userIdFavourites) filter.userLikes = { $in: [userId] };
    else if (userId) filter.posterId = userId;

    const galleries = await Gallery.find(filter)
      .populate("posterId")
      .select(["posterId", "imageUrl", "title", "description"])
      .lean()

    res.status(200).json(galleries);
  } catch (err) {
    next(createHttpError(500, err.message))
  }
}


export default router;
