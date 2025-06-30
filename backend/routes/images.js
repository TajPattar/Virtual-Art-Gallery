import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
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

    res.status(200).json(image)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
});

// update image details
router.patch("/:imageId", async (req, res, next) => {
  try {
    const { title, description, tags } = req.body

    // TODO: validate req body types (use express-validator? - https://github.com/express-validator/express-validator)

    if (!title || !description || !title.trim() || !description.trim()) {
      return next(createHttpError(400, "Image title and description are all required."))
    }

    // new returns updated doc
    const updatedImage = await Image.findByIdAndUpdate(req.params.imageId,
      { title, description, tags },
      { new: true, runValidators: true }
    )

    if (!updatedImage) {
      return next(createHttpError(404, `Cannot find and update image with id: ${req.params.imageId}`))
    }

    res.status(200).json(updatedImage)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

router.delete("/:imageId", async (req, res, next) => {
  // TODO: make this atomic with transactions - delete image and gallery should happen at same time to prevent errors
  try {
    const deletedImage = await Image.findByIdAndDelete(req.params.imageId)

    if (!deletedImage) {
      return next(createHttpError(404, `Cannot find and delete image with id: ${req.params.imageId}`))
    }

    await Gallery.updateMany(
      { "images.imageId": deletedImage._id },
      { $pull: { images: { imageId: deletedImage._id } } }
    )

    // respond with deleted image id?
    res.sendStatus(204)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

export default router;
