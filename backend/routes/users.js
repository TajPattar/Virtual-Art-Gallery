import { Router } from 'express';
import createHttpError from 'http-errors';
import { User } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import { isObjectIdOrHexString } from 'mongoose';
import { queryImages } from './images.js';
import { queryGalleries } from './galleries.js';
import multer from "multer";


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
  try {
    await validateUser(req.params.userId);
    return queryImages(req, res, next)
  } catch (err) {
    return next(err);
  }
})

// get user's galleries
router.get("/:userId/galleries", async (req, res, next) => {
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

// const storage = multer.diskStorage({
//     destination: (req, file, callBack) => {
//         callBack(null, 'public');
//     },
//     filename: (req, file, callBack) => {
//       callBack(null, file.filename);
//     }
// })

// let upload = multer({ dest: 'public/' })

const storage = multer.diskStorage({
  destination: (req, file, callBack) => {
      callBack(null, 'public');
  },
  filename: (req, file, callBack) => {
      // Generate a unique filename using timestamp and random number
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const extension = file.originalname.split('.').pop();
      callBack(null, `${uniqueSuffix}.${extension}`);
  }
});
let upload = multer({ dest: 'public/' })

////// let upload = multer({ storage: storage });

// update user info
router.patch("/:userId", upload.single('image'), async (req, res, next) => {
  try {
    const { bio } = req.body;
    const user = await validateUser(req.params.userId);
    if (bio) user.bio = bio;
    if (req.file) {
      user.image = req.file.filename;
    }
    if (req.file) {
      user.image = req.file.filename;
    }
    await user.save();
    res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
})

export default router;
