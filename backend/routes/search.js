import { Router } from "express";
import { Gallery } from "../schemas/gallery.js";
import { Image } from "../schemas/image.js";
import { User } from "../schemas/user.js";
import createHttpError from "http-errors";

var router = Router();

// since we don't have typescript
// text needs to match frontend category
const Category = {
  IMAGE: "Image",
  GALLERY: "Gallery",
  USER: "User",
  TAGS: "Tags"
}

// we don't have a date field to track most recent
const Filter = {
  DEFAULT: "Default",
  MOSTLIKES: "Most Likes"
}

// TODO: fix name mismatch -> filter is actually sorting
// TODO: pagination or limits
router.get("/", async (req, res, next) => {
  // validation goes here, TODO: zod
  const query = req.query.query
  const category = req.query.category || Category.IMAGE
  const filter = req.query.filter || Filter.DEFAULT

  // TODO: empty query === all results?
  if (!query || query.trim() === "") {
    return res.status(200).json({
      category,
      results: []
    })
  }

  // Moved this to the top since i need this for the tags search
  const escapeSpecialChars = term => {
    return term.replace(/[.*+?^${}()|+,\[\]\\<>_-]/g, '\\$&')
  }

  if (category === Category.TAGS) {
    try {
     // const tagQuery = { tags: { $regex: new RegExp(escapeSpecialChars(query.trim()), "i") } };
      const terms = query.trim().split(/\s+/).map(term => new RegExp(escapeSpecialChars(term), "i"));
      const tagQuery = {
        $and: terms.map(termRegex => ({
          tags: { $regex: termRegex }
        }))
      };
      let results;

      if (filter === Filter.MOSTLIKES) {
        results = await Image.aggregate()
            .match(tagQuery)
            .addFields({ likeCount: { $size: "$userLikes" } })
            .sort({ likeCount: "desc"  })
            .project({ likeCount: 0 })
      } else {
        results = await Image.find(tagQuery)
            .sort({ _id: -1 })
            .lean();
      }

      return res.status(200).json({ category, results });
    } catch (err) {
      return next(createHttpError(500, err.message));
    }
  }

  try {
    let model
    let fields
    switch (category) {
      case Category.IMAGE:
        model = Image;
        fields = ["title", "description", "tags"]
        break;
      case Category.GALLERY:
        model = Gallery;
        fields = ["name", "description"]
        break;
      case Category.USER:
        model = User;
        fields = ["username", "bio"]
        break;
      default:
        return next(createHttpError(404, "Invalid category"));
    }



    const terms = query.trim().split(/\s+/).map(term => new RegExp(escapeSpecialChars(term), "i"))
    // using logical AND from assignment 3
    const searchQuery = {
      $and:
        terms.map(termRegex => ({
          $or:
            fields.map(field => ({
              [field]: { $regex: termRegex }
            }))
        }))
    }

    let results
    if (filter === Filter.MOSTLIKES && category !== Category.USER) {
      results = await model.aggregate()
        .match(searchQuery)
        .addFields({ likeCount: { $size: "$userLikes" } })
        .sort({ likeCount: "desc" })
        .project({ likeCount: 0 })
    } else {
      results = await model.find(searchQuery)
        .sort({ _id: -1 }) // TODO: we don't have date created so we can't sort by most recent
        .lean()
    }

    res.status(200).json({
      category,
      results
    })
  } catch (err) {
    return next(createHttpError(500, err.message));
  }
})

export default router;
