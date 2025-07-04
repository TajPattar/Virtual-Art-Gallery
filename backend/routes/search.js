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
  USER: "User"
}

// we don't have a date field to track most recent
const Filter = {
  DEFAULT: "Default",
  MOSTLIKES: "Most Likes"
}

// function buildRegex(searchTerm) {
//   if (!searchTerm) {
//     return new RegExp("");
//   }

//   let regexParts = searchTerm.split(" ").map(word => `(${word})`);
//   return new RegExp(regexParts.join("|"), "i");
// }

// TODO: fix name mismatch -> filter is actually sorting
// TODO: pagination or limits
router.get("/", async (req, res, next) => {
  // validation goes here, TODO: zod
  const query = req.query.query
  const category = req.query.category || Category.IMAGE
  const filter = req.query.filter || Filter.DEFAULT

  // console.log("query ", query);
  // console.log("category ", category);
  // console.log("filter ", filter);

  // TODO: empty query === all results?
  if (!query || query.trim() === "") {
    return res.status(200).json({
      category,
      results: []
    })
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

    const terms = query.trim().split(/\s+/).map(term => new RegExp(term, "i"))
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

// router.post("/", async function (req, res) {
//   if (req.body === null || req.body === undefined) {
//     return res.status(400).send({ "message": "Missing request body." });
//   }

//   const searchTerm = req.body.searchTerm;
//   const searchCategory = req.body.searchCategory;

//   // TODO: use zod to validate
//   // Validate parameters
//   // if (searchCategory === null || searchTerm === undefined) {
//   //   return res.status(400).send({ "message": "Missing search category." });
//   // } else if (typeof searchCategory !== "string" && !(searchCategory instanceof String)) {
//   //   return res.status(400).send({
//   //     "message": "Incorrect type for search category; must be a string."
//   //   });
//   // } else if (typeof searchTerm !== "string" && !(searchTerm instanceof String)) {
//   //   return res.status(400).send({
//   //     "message": "Incorrect type for search term; must be a string."
//   //   });
//   // }

//   try {
//     const searchRegex = buildRegex(searchTerm.toLowerCase());
//     let result = [];

//     switch (searchCategory) {
//       case "Images":
//         const allImages = await Image.find();

//         for (const image of allImages) {
//           const titleIncludesTerm = searchRegex.test(image.title.toLowerCase());
//           const descriptionIncludesTerm = searchRegex.test(image.description.toLowerCase());
//           const tagsContainTerm = image.tags.some(tag => searchRegex.test(tag.toLowerCase()));

//           if (titleIncludesTerm && descriptionIncludesTerm && tagsContainTerm) {
//             result.push(image);
//           }
//         }

//         break;
//       case "Galleries":
//         result = await Gallery.find().or([
//           { "name": searchRegex },
//           { "description": searchRegex }
//         ]);
//         break;
//       case "Users":
//         result = await User.find().or([
//           { "username": searchRegex },
//           { "bio": searchRegex }
//         ]);
//         break;
//       default:
//         return res.status(400).send({ "message": "Invalid search category." });
//     }

//     return res.send(result);
//   } catch (error) {
//     return res.status(500).send({ "message": `Search error occurred - ${error}` });
//   }
// });

export default router;
