import { Router } from 'express';
var router = Router();

router.get('/', function(req, res, next) {
  res.json({ message: "Example user route" });
});

export default router;
