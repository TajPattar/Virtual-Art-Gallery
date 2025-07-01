import { Router } from 'express';
import { Gallery } from '../schemas/gallery.js';
import { User } from '../schemas/user.js';
import createHttpError from 'http-errors';
import mongoose from 'mongoose';

var router = Router();

// TODO: still need to do authentication parts such as when deleting a comment only orginal poster can do it

// Creating a gallery
router.post('/', async (req, res, next) => {
    try {
        const { name, description, imageUrl, posterId, images } = req.body;

        if (!name || !imageUrl || !posterId) {
            return next(createHttpError(400, "Gallery name, imageUrl, and posterId are required."));
        }

        const newGallery = new Gallery({
            name,
            description,
            imageUrl,
            posterId,
            images: images || [],
            comments: [],
            userLikes: [],
        });

        await newGallery.save();
        res.status(201).json(newGallery);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

//  Getting info of all galleries
router.get('/', async (req, res, next) => {
    try {
        const galleries = await Gallery.find({}).populate('posterId', 'username image');
        res.status(200).json(galleries);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Getting detailed info of one gallery
router.get('/:galleryId', async (req, res, next) => {
    try {
        const gallery = await Gallery
            .findById(req.params.galleryId)
            .populate('posterId', 'username image')
            .populate('comments.userId', 'username image')
            .populate('userLikes', 'username image')
            .populate('images.imageId')
            .lean();

        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        res.status(200).json(gallery);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Updating Gallery Info
// !!! This can also handle updating gallery image and background
router.patch('/:galleryId', async (req, res, next) => {
    try {
        const updatedGallery = await Gallery.findByIdAndUpdate(
            req.params.galleryId,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedGallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        res.status(200).json(updatedGallery);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

//  Deleting a gallery
router.delete('/:galleryId', async (req, res, next) => {
    try {
        const deletedGallery = await Gallery.findByIdAndDelete(req.params.galleryId);

        if (!deletedGallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        res.sendStatus(204);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// posting a comment on a gallery
router.post('/:galleryId/comments', async (req, res, next) => {
    try {
        const { userId, comment } = req.body;
        if (!userId || !comment) {
            return next(createHttpError(400, "userId and comment text are required."));
        }

        const gallery = await Gallery.findById(req.params.galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery with id ${req.params.galleryId} not found.`));
        }

        const newComment = { userId, comment };
        gallery.comments.push(newComment);
        await gallery.save();


        const addedComment = gallery.comments[gallery.comments.length - 1];
        await addedComment.populate({ path: 'userId', select: 'username image' });

        res.status(201).json(addedComment);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Deleting a comment on the gallery
router.delete('/:galleryId/comments/:commentId', async (req, res, next) => {
    try {
        const { galleryId, commentId } = req.params;

        const gallery = await Gallery.findById(galleryId);
        if (!gallery) {
            return next(createHttpError(404, `Gallery not found.`));
        }

        const comment = gallery.comments.id(commentId);
        if (!comment) {
            return next(createHttpError(404, `Comment not found.`));
        }

        gallery.comments.pull(commentId);
        await gallery.save();

        res.sendStatus(204);
    } catch (err) {
        next(createHttpError(500, err.message));
    }
});

// Updating likes
router.post('/:galleryId/like', async (req, res, next) => {
    try {
        const { userId } = req.body;
        if (!userId) {
            return next(createHttpError(400, "userId is required."));
        }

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



export default router;



