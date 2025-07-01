import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
import { User } from '../schemas/user.js';
var router = Router();

// endpoint for /images

export const queryImages = async (req, res, next) => {
  try {
    // we can handle search and filter here as well, just add to the filter obj
    const filter = {}
    const userId = req.query.userId
    if (userId) filter.posterId = userId

    // export interface Thumbnail {
    //     title: string;
    //     imageUrl: string;
    //     id: number;
    //     description?: string;
    //     tags?: string[];
    // }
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
// note: this should never be called
// Instead if you need all images from a specific user, call /api/users/:userId/images
router.get("/", queryImages)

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

    // TODO: respond with deleted image id?
    res.sendStatus(204)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

router.post("/:imageId/comments", async (req, res, next) => {
  try {
    // TODO: check if user is authenticated, use middleware
    const { userId, comment } = req.body
    const image = await Image.findById(req.params.imageId)
    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    if (!userId || !comment || !comment.trim() || !userId.trim()) {
      return next(createHttpError(400, "userId and comment are all required."))
    }

    const user = await User.findById(userId)
      .select(["username", "image"])
      .lean()
    if (!user) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`))
    }

    // TODO: probably add a date attribute to image schema to sort comments by most recent
    image.comments.unshift({ userId, comment })
    await image.save()

    res.status(201).json({
      _id: image.comments[0]._id,
      userId: user,
      comment: comment
    })
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

// Note: removed "{ _id: false }" from comment schema in order to delete a comment
// otherwise we will need to delete a comment based on exact text matches
router.delete("/:imageId/comments/:commentId", async (req, res, next) => {
  try {
    // TODO: check if user is authenticated, use middleware
    const image = await Image.findById(req.params.imageId)
    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    // TODO: check if image.posterId equals authenticated user

    image.comments.pull(req.params.commentId)
    await image.save()

    // TODO: respond with deleted comment id?
    res.sendStatus(204)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

// toggle likes for authenticated user on this specific image post
router.patch("/:imageId/likes", async (req, res, next) => {
  try {
    // TODO: check if user is authenticated, use middleware
    const { userId } = req.body
    const image = await Image.findById(req.params.imageId)
    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    const user = await User.exists({ _id: userId })
    if (!user) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`))
    }

    let toggledLike
    const likedIndex = image.userLikes.findIndex(id => id.toString() === user._id)
    if (likedIndex !== -1) {
      image.userLikes.push(user._id)
      toggledLike = true
    } else {
      image.splice(likedIndex, 1)
      toggledLike = false
    }

    await image.save()

    res.status(200).json({
      userId,
      imageId: image._id,
      toggledLike,
      likesCount: image.userLikes.length
    })
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

export default router;
