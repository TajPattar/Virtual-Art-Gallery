import { Router } from "express";
import { Gallery } from "../schemas/gallery.js";
import { Image } from "../schemas/image.js";
import { User } from "../schemas/user.js";

var router = Router();

function buildRegex(searchTerm) {
  if (!searchTerm) {
    return new RegExp("");
  }

  let regexParts = searchTerm.split(" ").map(word => `(${word})`);
  return new RegExp(regexParts.join("|"), "i");
}

router.post("/", async function (req, res) {
  if (req.body === null || req.body === undefined) {
    return res.status(400).send({ "message": "Missing request body." });
  }

  const searchTerm = req.body.searchTerm;
  const searchCategory = req.body.searchCategory;

  // Validate parameters
  console.log("validate parameters");
  if (searchCategory === null || searchTerm === undefined) {
    return res.status(400).send({ "message": "Missing search category." });
  } else if (typeof searchCategory !== "string" && !(searchCategory instanceof String)) {
    return res.status(400).send({
      "message": "Incorrect type for search category; must be a string."
    });
  } else if (typeof searchTerm !== "string" && !(searchTerm instanceof String)) {
    return res.status(400).send({
      "message": "Incorrect type for search term; must be a string."
    });
  }

  try {
    console.log("prepare to search images, galleries, or users");
    const searchRegex = buildRegex(searchTerm);
    let result = [];

    switch (searchCategory) {
      case "Images":
        const allImages = await Image.find();

        for (const image of allImages) {
          const titleIncludesTerm = searchRegex.test(image.title);
          const descriptionIncludesTerm = searchRegex.test(image.description);
          const tagsContainTerm = image.tags.some(tag => searchRegex.test(tag));

          if (titleIncludesTerm && descriptionIncludesTerm && tagsContainTerm) {
            result.push(image);
          }
        }

        break;
      case "Galleries":
        result = await Gallery.find().or([
          { "name": searchRegex },
          { "description": searchRegex }
        ]);
        break;
      case "Users":
        result = await User.find().or([
          { "username": searchRegex },
          { "bio": searchRegex }
        ]);
        break;
      default:
        return res.status(400).send({ "message": "Invalid search category." });
    }

    return res.send(result);
  } catch (error) {
    return res.status(500).send({ "message": `Search error occurred - ${error}` });
  }
});

export default router;
