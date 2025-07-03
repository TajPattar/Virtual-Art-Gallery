import { Router } from 'express';
import createHttpError from 'http-errors';
import { User } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import { Image } from '../schemas/image.js';
import { isObjectIdOrHexString } from 'mongoose';

var router = Router();

router.get('/', async function (req, res, next) {
  // res.json({ message: "Example user route" });
  const users = await User.find().exec(); // just put this here for now to show calling api from tests works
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
router.get("/:userId/images", (req, res, next) => {
  req.query.userId = req.params.userId
  return queryImages(req, res, next)
})

// get user's galleries
router.get("/:userId/galleries", (req, res, next) => {
  req.query.userId = req.params.userId
  return queryGalleries(req, res, next)
})

// get user's favorited images
router.get("/:userId/favorite-images", (req, res, next) => {
  req.query.userIdFavourites = req.params.userId
  return queryImages(req, res, next)
})

// get user's favorited galleries
router.get("/:userId/favorite-galleries", (req, res, next) => {
  req.query.userIdFavourites = req.params.userId
  return queryGalleries(req, res, next)
})


// get user's platform gallery images
router.get("/:userId/platform-images", (req, res, next) => {
  req.query.inPlatformGallery = true;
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
    const userId = req.query.userId
    if (userId) filter.posterId = userId
    if (userIdFavourites) filter.userLikes = { $in: [userId] };

    const galleries = await Gallery.find(filter)
      .populate("posterId")
      .select(["posterId", "imageUrl", "title", "description"])
      .lean()

    res.status(200).json(galleries);
  } catch (err) {
    next(createHttpError(500, err.message))
  }
}

// query group of images
// TODO: move to image routes
export const queryImages = async (req, res, next) => {
  try {
    const filter = {}
    const userId = req.query.userId
    if (userId) filter.posterId = userId
    if (userIdFavourites) filter.userLikes = { $in: [userId] };
    if (inPlatformGallery) filter.inPlatformGallery = inPlatformGallery === 'true';

    const images = await Image.find(filter)
      .populate("posterId")
      .select(["posterId", "imageUrl", "title", "description", "tags", "inPlatformGallery"])
      .lean()

    res.status(200).json(images)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
}

// get all users
// TODO: delete later
router.get('/testUsers', async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

export default router;

// function to add images (move to image routes)
// router.post('/upload', async (req, res, next) => {
//   try {
//     const { posterId, imageUrl, title, description, tags, width, height } = req.body;
//     if (!posterId || !imageUrl || !title || !description || !width || !height) {
//       return next(createHttpError(400, 'Missing required fields'));
//     }
//     const userExists = await User.findById(posterId);
//     if (!userExists) {
//       return next(createHttpError(404, 'User not found.'));
//     }
//     const newImage = new Image({
//       posterId,
//       imageUrl,
//       title,
//       description,
//       tags,
//       comments: [],
//       userLikes: [],
//       width,
//       height,
//       inPlatformGallery: false
//     });
//     const savedImage = await newImage.save();

//     res.status(200).json(savedImage);
//   } catch (err) {
//     return next(createHttpError(500, err.message));
//   }
// });