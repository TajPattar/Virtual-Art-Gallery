import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
import { User } from '../schemas/user.js';
import { isObjectIdOrHexString } from 'mongoose';
import upload from '../middlewares/uploadMiddleware.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { findGalleriesContainingImage } from './galleries.js';
import z from 'zod';

var router = Router();

// endpoint for /images

// query group of images
export const queryImages = async (req, res, next) => {
  try {
    const filter = {}
    const userId = req.params.userId
    const userIdFavourites = req.params.userIdFavourites
    const inPlatformGallery = (req.params.inPlatformGallery ? req.params.inPlatformGallery : req.query.inPlatformGallery)
    let limit = req.query.limit || ""
    let page = req.query.page || ""
    const query = req.query.query?.trim() || ""

    if (!req.user) filter.visibility = "Public"
    else if (req.user.userId != userId) filter.visibility = "Public"
    else if (req.query && req.query.visibility == "Public") filter.visibility = "Public"

    if (userIdFavourites) filter.userLikes = { $in: [userId] };
    else if (userId) filter.posterId = userId;

    if (inPlatformGallery) filter.inPlatformGallery = true;

    if (query) {
      // from search.js
      const escapeSpecialChars = term => term.replace(/[.*+?^${}()|+,\[\]\\<>_-]/g, '\\$&')
      const terms = query.split(/\s+/).map(term => new RegExp(escapeSpecialChars(term), "i"))
      const fields = ["title", "description", "tags"]
      filter.$and = terms.map(termRegex => ({
        $or: fields.map(field => ({ [field]: { $regex: termRegex } }))
      }))
    }

    const selectedFields = ["posterId", "imageUrl", "title", "description", "tags", "inPlatformGallery", "width", "height", "visibility"]

    // if page and limit are not specified -> keep original tests
    if (!page && !limit) {
      const images = await Image.find(filter)
        .populate("posterId")
        .sort({ createdAt: "desc" })
        .select(selectedFields)
        .lean()

      return res.status(200).json(images)
    }

    // TODO: refactor, pagination part is similar to queryGalleries

    // paginate
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

    // frontend: const LIMITS = [12, 24, 48, 96, 144]
    // users can choose their own limits in the url
    limit = clamp(parseInt(limit) || 48, 12, 144)

    const totalDocuments = await Image.countDocuments(filter)
    const totalPages = Math.max(1, Math.ceil(totalDocuments / limit))

    page = clamp(parseInt(page) || 1, 1, totalPages)

    const options = {
      page,
      limit,
      sort: { createdAt: "desc" },
      select: selectedFields,
      populate: "posterId",
      lean: true,
      leanWithId: false
    }

    /*
    Make sure both dependencies have the same return types
    // https://www.npmjs.com/package/mongoose-paginate-v2
    // https://www.npmjs.com/package/mongoose-aggregate-paginate-v2
    result = {
      docs {Array} - Array of documents
      totalDocs {Number} - Total number of documents in collection that match a query
      limit {Number} - Limit that was used
      hasPrevPage {Bool} - Availability of prev page.
      hasNextPage {Bool} - Availability of next page.
      page {Number} - Current page number
      totalPages {Number} - Total number of pages.
      offset {Number} - Only if specified or default page/offset values were used
      prevPage {Number} - Previous page number if available or NULL
      nextPage {Number} - Next page number if available or NULL
      pagingCounter {Number} - The starting index/serial/chronological number of first document in current page. (Eg: if page=2 and limit=10, then pagingCounter will be 11)
      meta {Object} - Object of pagination meta data (Default false).
    }
    */

    const result = await Image.paginate(filter, options)
    return res.status(200).json(result)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
}

// grab all the images
// if you need all images from a specific user, call /api/users/:userId/images
router.get("/", queryImages)

// image details
router.get("/:imageId", async (req, res, next) => {
  req.authNotRequired = true;
  next();
}, authMiddleware, async (req, res, next) => {
  try {
    if (!isObjectIdOrHexString(req.params.imageId)) {
      return next(createHttpError(404, `Invalid image id: ${req.params.imageId}`))
    }

    const image = await Image
      .findById(req.params.imageId)
      .populate("posterId")
      .populate("comments.userId")
      .lean()

    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    if (image.visibility == "Private" && !req.user) {
      return next(createHttpError(404, `Cannot view private unowned images`))
    }

    if (image.visibility == "Private" && image.posterId._id != req.user.userId) {
      return next(createHttpError(404, `Cannot view private unowned images`))
    }

    // probably a better way to do this using aggregate
    // descending order (newest):
    image.comments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    res.status(200).json(image)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
});

// update image details
// all fields can be optional, only provided ones are updated
router.patch("/:imageId", authMiddleware, async (req, res, next) => {
  try {
    const { title, description, tags, toggleLike, togglePlatformGallery, visibility } = req.body
    const userId = req.user.userId

    if (!isObjectIdOrHexString(req.params.imageId) || !isObjectIdOrHexString(userId)) {
      return next(createHttpError(404, `Invalid id`))
    }

    // TODO: remove redundant user check, already checked in auth middleware
    const user = await User.exists({ _id: userId })
    if (!user) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`))
    }

    const image = await Image.findById(req.params.imageId).populate("posterId")
    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    // NOTE: posterId is populated above!
    // this only applies to changing an image detail such as title, description, tags, and in platform gallery
    if ((title || description || tags || togglePlatformGallery || visibility) &&
      userId.toString() !== image.posterId._id.toString()) {
      return next(createHttpError(403, `You cannot update image with id: ${req.params.imageId} because you are not the owner of this image.`))
    }

    // TODO: validate req body types - e.g. title must be string
    // (use express-validator? - https://github.com/express-validator/express-validator)
    if (title) {
      try {
        z.string().parse(title);
      } catch (err) {
        return next(createHttpError(400, err.message));
      }
      image.title = title
    }
    if (description) {
      try {
        z.string().parse(description);
      } catch (err) {
        return next(createHttpError(400, err.message));
      }
      image.description = description
    }
    if (tags) {
      try {
        z.array(z.string()).parse(tags);
      } catch (err) {
        return next(createHttpError(400, err.message));
      }
      image.tags = tags
    }

    const galleryIds = [];
    if (visibility && visibility != image.visibility) {
      image.visibility = visibility
      image.inPlatformGallery = false;

      const galleries = visibility === "Private"
        ? await findGalleriesContainingImage(image, "Public")
        : await findGalleriesContainingImage(image);

      for (const gallery of galleries) {
        if (visibility === "Private") {
          await Gallery.updateOne( { _id: gallery._id }, { $pull: { images: { imageId: image._id } } } );
        }
        galleryIds.push(gallery._id.toString());
      }
    }

    if (toggleLike) {
      const likedIndex = image.userLikes.findIndex(id => id.equals(user._id))
      likedIndex === -1 ? image.userLikes.push(user._id) : image.userLikes.splice(likedIndex, 1);
    }

    if (togglePlatformGallery) {
      image.inPlatformGallery = !image.inPlatformGallery
      image.visibility = "Public"
    }

    await image.save()

    res.status(200).json({
      ...image.toObject(),
      galleriesChanged: galleryIds
    });
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

router.delete("/:imageId", authMiddleware, async (req, res, next) => {
  try {
    if (!isObjectIdOrHexString(req.params.imageId)) {
      return next(createHttpError(404, `Invalid image id: ${req.params.imageId}`))
    }

    const imageToDelete = await Image.findById(req.params.imageId)

    if (!imageToDelete) {
      return next(createHttpError(404, `Cannot find and delete image with id: ${req.params.imageId}`))
    }

    if (req.user.userId.toString() !== imageToDelete.posterId.toString()) {
      return next(createHttpError(403, `You cannot delete image with id: ${req.params.imageId} because you are not the owner of this image.`))
    }
    const deletedImage = await Image.findByIdAndDelete(req.params.imageId)

    const galleries = await findGalleriesContainingImage(deletedImage);
    const galleryIds = [];
    for (const gallery of galleries) {
      await Gallery.updateOne({ _id: gallery._id }, { $pull: { images: { imageId: deletedImage._id } } });
      galleryIds.push(gallery._id.toString());
    }

    // TODO: respond with deleted image id?
    res.status(200).json(galleryIds)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

router.post("/:imageId/comments", authMiddleware, async (req, res, next) => {
  try {
    // TODO: check if user is authenticated, use middleware
    const { comment } = req.body
    const userId = req.user.userId

    if (!isObjectIdOrHexString(req.params.imageId) || !isObjectIdOrHexString(userId)) {
      return next(createHttpError(404, `Invalid id`))
    }

    const image = await Image.findById(req.params.imageId)
    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    if (!comment || !comment.trim()) {
      return next(createHttpError(400, "Comment should not be empty."))
    }

    try {
      z.string().parse(comment);
    } catch (err) {
      return next(createHttpError(400, err.message));
    }

    const user = await User.findById(userId)
      .select(["username", "image"])
      .lean()
    // TODO: remove redundant user check, already checked in auth middleware
    if (!user) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`))
    }

    // TODO: probably add a date attribute to image schema to sort comments by most recent
    image.comments.unshift({ userId, comment })
    await image.save()

    res.status(201).json({
      _id: image.comments[0]._id,
      userId: user,
      comment
    })
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

// Note: removed "{ _id: false }" from comment schema in order to delete a comment
// otherwise we will need to delete a comment based on exact text matches
router.delete("/:imageId/comments/:commentId", authMiddleware, async (req, res, next) => {
  try {
    if (!isObjectIdOrHexString(req.params.imageId) || !isObjectIdOrHexString(req.params.commentId)) {
      return next(createHttpError(404, `Invalid id`))
    }
    const userId = req.user.userId

    // TODO: remove redundant user check, already checked in auth middleware
    const userExists = await User.exists({ _id: userId })
    if (!userExists) {
      return next(createHttpError(404, `Cannot find user with id: ${userId}`))
    }

    const image = await Image.findById(req.params.imageId)
    if (!image) {
      return next(createHttpError(404, `Cannot find image with id: ${req.params.imageId}`))
    }

    const comment = image.comments.find(comment => comment._id.toString() === req.params.commentId)
    if (!comment) {
      return next(createHttpError(404, `Cannot find comment with id: ${req.params.commentId}`))
    }

    if (comment.userId.toString() !== userId.toString()) {
      return next(createHttpError(403, `You cannot delete comment with id: ${req.params.commentId} because you are not the owner of this comment.`))
    }

    image.comments.pull(req.params.commentId)
    await image.save()

    // TODO: respond with deleted comment id?
    res.sendStatus(204)
  } catch (err) {
    next(createHttpError(500, err.message))
  }
})

// add images
router.post('/upload', upload.single('image'), async (req, res, next) => {
  try {
    const { posterId, title, description, tags, width, height, visibility } = req.body;
    if (!posterId || !title || !width || !height) {
      return next(createHttpError(400, 'Missing required fields'));
    }

    const AddImageParams = z.object({
      posterId: z.any(), // TODO: correct type?
      title: z.string(),
      description: z.string().optional(),
      tags: z.any().optional(),  // TODO: correct type?
      // TODO: confirm the type of the width and height sent, then use that instead of any
      width: z.any(),
      height: z.any()
    });

    try {
      AddImageParams.parse(req.body);
    } catch (err) {
      return next(createHttpError(400, err.message));
    }

    const widthNum = Number(width);
    const heightNum = Number(height);
    if (typeof posterId === 'string' && !isObjectIdOrHexString(posterId)) {
      return next(createHttpError(404, `Invalid user id`));
    }
    const userExists = await User.findById(posterId);
    if (!userExists) {
      return next(createHttpError(404, 'User not found.'));
    }

    let newImage = new Image({
      posterId: userExists,
      imageUrl: null,
      title,
      description,
      tags: tags ? tags.split(',') : [],
      comments: [],
      userLikes: [],
      width: widthNum,
      height: heightNum,
      inPlatformGallery: false,
      visibility: visibility
    });

    if (req.file) {
      newImage.imageUrl = req.file.filename || req.file.originalname;
    }

    const savedImage = await newImage.save();

    res.status(200).json(savedImage);
  } catch (err) {
    console.log(err.message)
    return next(createHttpError(500, err.message));
  }
});

export default router;
