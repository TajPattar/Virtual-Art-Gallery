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

const Filter = {
  MOSTLIKES: "Most Likes",
  NEW: "New",
  OLD: "Old"
}

// TODO: fix name mismatch -> filter is actually sorting
// TODO: pagination or limits
router.get("/", async (req, res, next) => {
  // validation goes here, TODO: zod
  const query = req.query.query || ""
  const category = req.query.category || Category.IMAGE
  const filter = req.query.filter || Filter.NEW
  let page = req.query.page || ""
  let limit = req.query.limit || ""
  const hiddenFilter = {}

  // TODO: empty query === all results?
  if (!query || query.trim() === "") {
    if (!page && !limit) {
      return res.status(200).json({ category, results: [] })
    } else {
      return res.status(200).json({
        category,
        docs: [],
        totalDocs: 0,
        limit,
        totalPages: 1,
        page,
        pagingCounter: 1,
        hasPrevPage: false,
        hasNextPage: false,
        prevPage: null,
        nextPage: null
      })
    }
  }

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

  const escapeSpecialChars = term => term.replace(/[.*+?^${}()|+,\[\]\\<>_-]/g, '\\$&')
  const terms = query.trim().split(/\s+/).map(term => new RegExp(escapeSpecialChars(term), "i"))
  // using logical AND from assignment 3
  const match = {
    $and: terms.map(termRegex => ({
      $or: fields.map(field => ({ [field]: { $regex: termRegex } }))
    }))
  }

  if (Object.keys(hiddenFilter).length > 0) {
    match.$and.push(hiddenFilter)
  }

  let aggregate = model.aggregate()
  aggregate.match(match)

  switch (filter) {
    case Filter.MOSTLIKES:
      if (category !== Category.USER) {
        aggregate
          .addFields({ likeCount: { $size: "$userLikes" } })
          .sort({ likeCount: "desc" })
          .project({ likeCount: 0 })
        break
      }
    // goes to default if incorrect category
    case Filter.NEW:
      aggregate.sort({ createdAt: "desc" })
      break
    case Filter.OLD:
      aggregate.sort({ createdAt: "asc" })
      break
    default:
      aggregate.sort({ createdAt: "desc" })
      break
  }

  // make sure tests still pass with original query
  if (!page && !limit) {
    try {
      const results = await aggregate.exec()
      return res.status(200).json({ category, results })
    } catch (err) {
      return next(createHttpError(500, err.message));
    }
  }

  // stuff from queryImages / queryGalleries
  try {
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

    // frontend: const LIMITS = [12, 24, 48, 96, 144]
    // users can choose their own limits in the url
    limit = clamp(parseInt(limit) || 48, 12, 144)

    const totalDocuments = await model.countDocuments(match)
    const totalPages = Math.max(1, Math.ceil(totalDocuments / limit))

    page =  clamp(parseInt(page) || 1, 1, totalPages)

    const options = {
      page,
      limit,
      lean: true,
      leanWithId: false
    }

    const result = await model.aggregatePaginate(aggregate, options)
    return res.status(200).json({
      category,
      ...result
    })
  } catch (err) {
    return next(createHttpError(500, err.message))
  }
})

export default router;
