import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
var router = Router();

// endpoint for /images

// image details
router.get("/:imageId", async (req, res, next) => {
  try {
    const image = await Image
      .findById(req.params.imageId)
      .populate("posterId")
      .populate("comments.userId")
      .lean()

    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    res.json(image)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
});


export default router;
