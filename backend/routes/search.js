import { Router } from "express";
import { Gallery } from "../schemas/gallery";
import { Image } from "../schemas/image";
import { User } from "../schemas/user";

var router = Router();

router.post("/search", async function (req, res, next) {
  const searchTerm = req.body.searchTerm;
  const searchCategory = req.body.searchCategory;

  if (searchCategory === null || searchTerm === undefined) {
    return res.status(400).send({ "message": "Missing search category." });
  } else if (!(searchCategory instanceof string)) {
    return res.status(400).send({
      "message": "Incorrect type for search category; must be a string."
    });
  } else if (!(searchTerm instanceof string)) {
    return res.status(400).send({
      "message": "Incorrect type for search term; must be a string."
    });
  }

  let type;

  switch (searchCategory) {
    case "Images":
      type = Image;
      break;
    case "Galleries":
      type = Gallery;
      break;
    case "Users":
      type = User;
      break;
    default:
      return res.status(400).send({ "message": "Invalid search category." });
  }

  try {
    throw new Error("Not implemented.");
  } catch (error) {
    return res.status(500).send({ "message": `Search ${error}` });
  }
});

export default router;
