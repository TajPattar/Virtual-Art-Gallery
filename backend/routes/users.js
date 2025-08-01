import { Router } from 'express';
import createHttpError from 'http-errors';
import { User } from '../schemas/user.js';
import { isObjectIdOrHexString } from 'mongoose';
import { queryImages } from './images.js';
import { queryGalleries } from './galleries.js';
import upload from '../middlewares/uploadMiddleware.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import z from 'zod';

var router = Router();

// sample to get all user info
router.get('/', async function (req, res, next) {
  const users = await User.find(); // just put this here for now to show calling api from tests works
  return res.send(users)
});

// check if user is valid
async function validateUser(userId) {
  if (!isObjectIdOrHexString(userId)) {
    throw createHttpError(404, `Invalid user id: ${userId}`);
  }
  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, `Cannot find user with id: ${userId}`);
  }
  return user;
}

// get user information
router.get("/:userId", async (req, res, next) => {
  try {
    const user = await validateUser(req.params.userId);
    res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
})

// get user's images
router.get("/:userId/images", async (req, res, next) => {
  req.authNotRequired = true;
  next();
}, authMiddleware, async (req, res, next) => {
  try {
    await validateUser(req.params.userId);
    return queryImages(req, res, next)
  } catch (err) {
    return next(err);
  }
})

// get user's galleries
router.get("/:userId/galleries", async (req, res, next) => {
  req.authNotRequired = true;
  next();
}, authMiddleware, async (req, res, next) => {
  try {
    await validateUser(req.params.userId);
    return queryGalleries(req, res, next)
  } catch (err) {
    return next(err);
  }
})

// get user's favorited images
router.get("/:userId/favorite-images", async (req, res, next) => {
  try {
    await validateUser(req.params.userId);
    req.params.userIdFavourites = true;
    return queryImages(req, res, next)
  } catch (err) {
    return next(err);
  }
})

// get user's favorited galleries
router.get("/:userId/favorite-galleries", async (req, res, next) => {
  try {
    await validateUser(req.params.userId);
    req.params.userIdFavourites = true;
    return queryGalleries(req, res, next)
  } catch (err) {
    return next(err);
  }
})

// get user's platform gallery images
router.get("/:userId/platform-images", async (req, res, next) => {
  try {
    await validateUser(req.params.userId);
    req.params.inPlatformGallery = true;
    return queryImages(req, res, next)
  } catch (err) {
    return next(err);
  }
})

// update user info
router.patch("/:userId", authMiddleware, upload.single('image'), async (req, res, next) => {
  try {
    const { bio } = req.body;
    const user = await validateUser(req.params.userId);
    if (req.user.userId != user._id.toString()) {
      return next(createHttpError(403, `You need to be the owner of this profile to make changes.`))
    }

    if (bio) {
      try {
        z.string().parse(bio);
      } catch (err) {
        return next(createHttpError(400, err.message));
      }

      user.bio = bio;
    }

    if (req.file) {
      user.image = req.file.filename || req.file.originalname;
    }
    
    // Handle settings updates
    if (req.body.hasSeenProfilePageTour !== undefined) {
      // Initialize settings object if it doesn't exist
      if (!user.settings) {
        user.settings = {};
      }
      if (req.body.hasSeenProfilePageTour === 'true') {
        user.settings.hasSeenProfilePageTour = true
      }
    }
    if (req.body.hasSeenGalleryEditTour !== undefined) {
      // Initialize settings object if it doesn't exist
      if (!user.settings) {
        user.settings = {};
      }
      if (req.body.hasSeenGalleryEditTour === 'true') {
        user.settings.hasSeenGalleryEditTour = true
      }
    }
    
    await user.save();
    res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
})

router.patch("/:userId/preferences", authMiddleware, async (req, res, next) => {
  try {
    const user = await validateUser(req.params.userId);

    if (req.user.userId !== user._id.toString()) {
      return next(createHttpError(403, "Forbidden: You can only update your own preferences."));
    }

    const { warnOnPlatformGallery } = req.body;
    if (typeof warnOnPlatformGallery !== 'boolean') {
      return next(createHttpError(400, "Invalid value for warnOnPlatformGallery. Must be a boolean."));
    }

    user.warnOnPlatformGallery = warnOnPlatformGallery;
    await user.save();

    res.status(200).json({
      _id: user._id,
      warnOnPlatformGallery: user.warnOnPlatformGallery
    });
  } catch (err) {
    return next(err);
  }
});


export default router;
