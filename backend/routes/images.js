import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
import { User } from '../schemas/user.js';
import { isObjectIdOrHexString } from 'mongoose';

var router = Router();

// endpoint for /images

// query group of images
export const queryImages = async (req, res, next) => {
  try {
    const filter = {}
    const userId = req.params.userId
    const userIdFavourites = req.params.userIdFavourites
    const inPlatformGallery = req.params.inPlatformGallery
    if (userIdFavourites) filter.userLikes = { $in: [userId] };
    else if (userId) filter.posterId = userId;
    if (inPlatformGallery) filter.inPlatformGallery = true;

    const images = await Image.find(filter)
      .populate("posterId")
      .select(["posterId", "imageUrl", "title", "description", "tags", "inPlatformGallery"])
      .lean()

    res.status(200).json(images)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
}

// grab all the images
router.get("/", queryImages)

// add images
router.post('/upload', async (req, res, next) => {
  try {
    // TODO: save actual images to backend
    const { posterId, imageUrl, title, description, tags, width, height } = req.body;
    if (!posterId || !imageUrl || !title || !description || !tags || !width || !height) {
      return next(createHttpError(400, 'Missing required fields'));
    }
    if (typeof posterId === 'string' && !isObjectIdOrHexString(posterId)) {
      return next(createHttpError(404, `Invalid user id`));
    }
    const userExists = await User.findById(posterId);
    if (!userExists) {
      return next(createHttpError(404, 'User not found.'));
    }
    const newImage = new Image({
      posterId: userExists,
      imageUrl,
      title,
      description,
      tags,
      comments: [],
      userLikes: [],
      width,
      height,
      inPlatformGallery: false
    });
    const savedImage = await newImage.save();

    res.status(200).json(savedImage);
  } catch (err) {
    console.log(err.message)
    return next(createHttpError(500, err.message));
  }
});


export default router;