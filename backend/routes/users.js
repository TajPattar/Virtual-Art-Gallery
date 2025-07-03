import { Router } from 'express';
import { queryImages } from './images.js';
var router = Router();

router.get('/', function(req, res, next) {
  res.json({ message: "Example user route" });
});

router.get("/:userId/images", (req, res, next) => {
  req.params.userId = req.params.userId
  return queryImages(req, res, next)
})

export default router;
