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
  const hiddenFilter = {}

  // TODO: empty query === all results?
  if (!query || query.trim() === "") {
    return res.status(200).json({
      category,
      results: []
    })
  }


  const escapeSpecialChars = term => {
    return term.replace(/[.*+?^${}()|+,\[\]\\<>_-]/g, '\\$&')
  }



  try {
    let model
    let fields
    switch (category) {
      case Category.IMAGE:
        model = Image;
        hiddenFilter.visibility = "Public"
        fields = ["title", "description", "tags"]
        break;
      case Category.GALLERY:
        model = Gallery;
        hiddenFilter.visibility = "Public"
        fields = ["name", "description"]
        break;
      case Category.USER:
        model = User;
        fields = ["username", "bio"]
        break;
      case Category.TAGS:
        model = Image;
        hiddenFilter.visibility = "Public"
        fields = ["tags"]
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
    if (Object.keys(hiddenFilter).length > 0) {
      searchQuery.$and.push(hiddenFilter)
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
