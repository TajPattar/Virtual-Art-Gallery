import { Router } from 'express';
import { Gallery } from '../schemas/gallery.js';
import createHttpError from 'http-errors';
import mongoose from 'mongoose';
import upload from '../middlewares/uploadMiddleware.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import z from 'zod';

var router = Router();

const galleryImage = z.object({
    imageId: z.union([z.string(), z.instanceof(Object).transform((id) => id.toString())]),
    rotation: z.number(),
    positionX: z.number(),
    positionY: z.number(),
    width: z.number(),
    height: z.number(),
});

// Creating a gallery
router.post('/', authMiddleware, async (req, res, next) => {
    try {
        const { name, description, imageUrl, images, visibility } = req.body;

        const posterId = req.user.userId;

        if (!name || !imageUrl || !posterId) {
            return next(createHttpError(400, "Gallery name, imageUrl, and posterId are required."));
        }
        const GalleryCreateParams = z.object({
            name: z.string(),
            description: z.string().optional(),
            imageUrl: z.string(),
            images: z.array(galleryImage).optional()
        });

        try {
            GalleryCreateParams.parse(req.body);
        } catch (err) {
            console.log(err.message)
            return next(createHttpError(400, err.message));
        }

        const newGallery = new Gallery({
            ...req.body,
            name,
            description,
            imageUrl,
            posterId,
            images: images || [],
            comments: [],
            userLikes: [],
            visibility: visibility || "Public"
        });

        await newGallery.save();
        res.status(201).json(newGallery);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

//  Getting info of all galleries
/*router.get('/', async (req, res, next) => {
    try {
        const galleries = await Gallery.find({}).populate('posterId', 'username image');
        res.status(200).json(galleries);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});*/

router.get('/', async (req, res, next) => {
    try {
        const filter = {};
        const userId = req.params.userId;

        if (req.originalUrl.includes('favorite-galleries')) {
            filter.userLikes = { $in: [userId] };
        }
        else if (userId) {
            filter.posterId = userId;
        }

        const galleries = await Gallery.find(filter).populate('posterId', 'username image');
        res.status(200).json(galleries);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Getting detailed info of one gallery
router.get("/:galleryId", async (req, res, next) => {
  req.authNotRequired = true;
  next();
}, authMiddleware, async (req, res, next) => {
    try {
        const gallery = await Gallery
            .findById(req.params.galleryId)
            .populate('posterId', 'username image')
            .populate('comments.userId', 'username image')
            // .populate('userLikes', 'username image') // based on frontend, Gallery.userLikes should be string[]
            .populate('images.imageId')
            .lean();

        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }
        
        if (gallery.visibility == "Private" && !req.user) {
        return next(createHttpError(404, `Cannot view private unowned galleries`))
        }
    
        if (gallery.visibility == "Private" && gallery.posterId._id != req.user.userId) {
        return next(createHttpError(404, `Cannot view private unowned galleries`))
        }

        // probably a better way to do this using aggregate
        // descending order (newest):
        gallery.comments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

        res.status(200).json(gallery);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Updating Gallery Info
// !!! This can also handle updating gallery image and background
router.patch('/:galleryId', authMiddleware, upload.single('image'), async (req, res, next) => {
    try {

        // AUTH
        const userId = req.user.userId;
        /*const { userId } = req.body;
        if (!userId) {
            return next(createHttpError(401, "A userId must be provided to update."));
        }
*/
        let gallery = await Gallery.findById(req.params.galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        // AUTH
        if (gallery.posterId.toString() !== userId) {
            return next(createHttpError(403, "Forbidden: You do not have permission to edit this gallery."));
        }
        if (req.file && req.body.thumbnail) {
            try {
                z.string().parse(req.body.thumbnail);
            } catch (err) {
                return next(createHttpError(400, err.message));
            }

            const field = req.body.thumbnail === 'background' ? 'backgroundImage' : 'imageUrl';
            gallery[field] = req.file.filename || req.file.originalname;
        }
        if (req.body.imaging) {
            gallery.images = JSON.parse(req.body.imaging);
            const GalleryImages = z.array(galleryImage);
            try {
                GalleryImages.parse(gallery.images);
            } catch (err) {
                return next(createHttpError(400, err.message));
            }
        }
        if (req.body.backgroundEffecting) {
            gallery.backgroundEffects = JSON.parse(req.body.backgroundEffecting);
            const BackgroundEffects = z.object({
                stars: z.boolean()
            });

            try {
                BackgroundEffects.parse(gallery.backgroundEffects);
            } catch (err) {
                return next(createHttpError(400, err.message));
            }
        }

        gallery.set(req.body);
        await gallery.save();
        res.status(200).json(gallery);
    } catch (err) {
        console.log(err.message);
        next(createHttpError(500, err.message));

    }
});

//  Deleting a gallery
router.delete('/:galleryId', authMiddleware, async (req, res, next) => {
    try {
        // AUTH

        const userId = req.user.userId;
        /* const { userId } = req.body;
         if (!userId) {
             return next(createHttpError(401, "A userId must be provided to delete."));
         }*/

        const gallery = await Gallery.findById(req.params.galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        // AUTH
        // TODO: remove - already checked in authMiddleware
        if (gallery.posterId.toString() !== userId) {
            return next(createHttpError(403, "Forbidden: You do not have permission to delete this gallery."));
        }

        await Gallery.findByIdAndDelete(req.params.galleryId);
        res.sendStatus(204);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// posting a comment on a gallery
router.post('/:galleryId/comments', authMiddleware, async (req, res, next) => {
    try {
        // const { userId, comment } = req.body;
        const { comment } = req.body;
        const userId = req.user.userId;
        if (!userId || !comment) {
            return next(createHttpError(400, "userId and comment text are required."));
        }

        try {
            z.string().parse(comment);
        } catch (err) {
            return next(createHttpError(400, err.message));
        }

        const gallery = await Gallery.findById(req.params.galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        const newComment = { userId, comment };
        gallery.comments.unshift(newComment);
        await gallery.save();


        const addedComment = gallery.comments[0];
        // await addedComment.populate({ path: 'userId', select: 'username image' });

        res.status(201).json(addedComment);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Deleting a comment on the gallery
router.delete('/:galleryId/comments/:commentId', authMiddleware, async (req, res, next) => {
    try {
        const { galleryId, commentId } = req.params;
        // AUTH
        // const { userId } = req.body;
        const userId = req.user.userId;

        if (!userId) {
            return next(createHttpError(401, "A userId must be provided to delete this comment."));
        }

        const gallery = await Gallery.findById(galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery not found.`));
        }

        const comment = gallery.comments.id(commentId);
        if (!comment) {
            return next(createHttpError(404, `Comment not found.`));
        }

        if (comment.userId.toString() !== userId) {
            return next(createHttpError(403, "Forbidden: You can only delete your own comments."));
        }

        gallery.comments.pull(commentId);
        await gallery.save();

        res.sendStatus(204);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Updating likes
router.post('/:galleryId/like', authMiddleware, async (req, res, next) => {
    try {
        // AUTH
        const userId = req.user.userId;
        /*const { userId } = req.body;
        if (!userId) {
            return next(createHttpError(400, "userId is required."));
        }*/

        const gallery = await Gallery.findById(req.params.galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery not found.`));
        }

        const userObjectId = new mongoose.Types.ObjectId(userId);
        const isLiked = gallery.userLikes.some(id => id.equals(userObjectId));

        const updateOperation = isLiked
            ? { $pull: { userLikes: userObjectId } }
            : { $addToSet: { userLikes: userObjectId } };

        const updatedGallery = await Gallery.findByIdAndUpdate(
            req.params.galleryId,
            updateOperation,
            { new: true }
        ).populate('userLikes', 'username image');

        if (!updatedGallery) {
            return next(createHttpError(404, 'Gallery not found after attempting to like.'));
        }

        res.status(200).json({ userLikes: updatedGallery.userLikes });
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Getting all tags from the images within a gallery
router.get('/:galleryId/tags', async (req, res, next) => {
    try {
        const gallery = await Gallery.findById(req.params.galleryId)
            .populate({
                path: 'images.imageId',
                select: 'tags'
            });

        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        const allTags = gallery.images.flatMap(image => image.imageId ? image.imageId.tags : []);
        gallery.images.forEach((image, index) => {
            if (image.imageId && image.imageId.tags) {
                console.log(`Image ${index + 1} tags:`, image.imageId.tags);
            } else {
                console.log(`Image ${index + 1} has no tags.`);
            }
        });
        // Added this just in case there is overlapping tags, shouldnt be
        const uniqueTags = [...new Set(allTags)];

        res.status(200).json(uniqueTags);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// query group of galleries
export const queryGalleries = async (req, res, next) => {
    try {
        const filter = {}
        const userId = req.params.userId
        const userIdFavourites = req.params.userIdFavourites
        let limit = req.query.limit || ""
        let page = req.query.page || ""
        const query = req.query.query?.trim() || ""

        if (!req.user) filter.visibility = "Public"
        else if (req.user.userId != userId) filter.visibility = "Public"

        if (userIdFavourites) filter.userLikes = { $in: [userId] };
        else if (userId) filter.posterId = userId;

        // same as image.js queryImages
        if (query) {
            // from search.js
            const escapeSpecialChars = term => term.replace(/[.*+?^${}()|+,\[\]\\<>_-]/g, '\\$&')
            const terms = query.split(/\s+/).map(term => new RegExp(escapeSpecialChars(term), "i"))
            const fieldsToSearch = ["name", "description"]
            filter.$and = terms.map(termRegex => ({
                $or: fieldsToSearch.map(field => ({ [field]: { $regex: termRegex } }))
            }))
        }

        const selectedFields = ["posterId", "imageUrl", "name", "description", "visibility"]

        // if page and limit are not specified -> keep original tests
        if (!page && !limit) {
            const galleries = await Gallery.find(filter)
                .populate("posterId")
                .sort({ createdAt: "desc" })
                .select(selectedFields)
                .lean()
            return res.status(200).json(galleries);
        }

        // TODO: refactor, pagination part is similar to queryImages

        // paginate
        const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

        // frontend: const LIMITS = [12, 24, 48, 96, 144]
        // users can choose their own limits in the url
        limit = clamp(parseInt(limit) || 48, 12, 144)

        const totalDocuments = await Gallery.countDocuments(filter)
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

        const result = await Gallery.paginate(filter, options)
        return res.status(200).json(result)
    } catch (err) {
        next(createHttpError(500, err.message))
    }
}

export async function findGalleriesContainingImage(image, visibility = null, id = null) {
    const filter = { "images.imageId": image._id };

    if (visibility && id) {
        filter.$or = [
            { posterId: { $ne: id } },
            { visibility: visibility}
        ];
    }

    return Gallery.find(filter);
}

export default router;
