import { Router } from 'express';
var router = Router();
import { User } from '../schemas/user.js'
import { Image } from '../schemas/image.js'
import { Gallery } from '../schemas/gallery.js'

router.get('/', async (req, res, next) => {
  const users = await User.find({})
  const images = await Image.find({})
  const galleries = await Gallery.find({})
  res.json({ message: "Example route", users: users, images: images, galleries: galleries });
});

export default router;
