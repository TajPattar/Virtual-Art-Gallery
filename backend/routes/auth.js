import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
import { User } from '../schemas/user.js';
import { isObjectIdOrHexString } from 'mongoose';
import { jwt } from 'jsonwebtoken';
import 'dotenv/config'; // https://www.npmjs.com/package/dotenv#how-do-i-use-dotenv-with-import

var router = Router();
const saltRounds = 10;

// endpoint for /auth (register and login)

// query group of images
// export const queryImages = async (req, res, next) => {
//   try {
//     const filter = {}
//     const userId = req.params.userId
//     const userIdFavourites = req.params.userIdFavourites
//     const inPlatformGallery = req.params.inPlatformGallery
//     if (userIdFavourites) filter.userLikes = { $in: [userId] };
//     else if (userId) filter.posterId = userId;
//     if (inPlatformGallery) filter.inPlatformGallery = true;

//     const images = await Image.find(filter)
//       .populate("posterId")
//       .select(["posterId", "imageUrl", "title", "description", "tags", "inPlatformGallery"])
//       .lean()

//     res.status(200).json(images)
//   } catch (err) {
//     next(createHttpError(500, err.message))
//   }
// }

// // grab all the images
// router.get("/", queryImages)

router.get('/auth/protectedroutetest', async (req, res, next) => {
    // verify JWT
    if (verifyJwt(req.body)) {
        // continue with process
        return next(createHttpError(200, 'Token valid.'));
    } else {
        // token invalid
        return next(createHttpError(401, 'Token invalid - Username or password is incorrect.'));
    }
})


// Reference: https://www.geeksforgeeks.org/json-web-token-jwt/
// Reference: https://www.npmjs.com/package/jsonwebtoken#jwtverifytoken-secretorpublickey-options-callback
function verifyJwt(token) {
    try {
        var decoded = jwt.verify(token, `${process.env.JWT_SECRET}`);
      } catch(err) {
        // token invalid
        return false
    }
    // token valid
    return true;
}

// Login to an account
router.post('/auth/login', async (req, res, next) => { // the json web token isn't sent here right? this needs to return a jwt token
    try {
        const { username, password }  = req.body;
        if (!username || !password ) {
            return next(createHttpError(400, 'Missing required fields'));
        }
        const user = await User.findById(posterId);
        if (!user) {
            return next(createHttpError(401, 'Username or password is incorrect.')); // User does not exist, however, for security reasons, do not tell the frontend that.
        }

        generateToken

        // Reference: https://stackoverflow.com/a/40077486
        bcrypt.compare(req.body.password, user.password, function(err, res) {
            if (err){
                // handle error
                return next(createHttpError(500, 'Server error'));
            }
            if (res) {
                // Send JWT

                // Reference: https://www.npmjs.com/package/jsonwebtoken
                // Reference: https://medium.com/@maison.moa/using-jwt-json-web-tokens-to-authorize-users-and-protect-api-routes-3e04a1453c3e
                var token = jwt.sign({ userId: user._id, user: username}, `${process.env.JWT_SECRET}`, {expiresIn: '1h'});
                return next(createHttpError(200, token));
            } else {
                // response is OutgoingMessage object that server response http request
                // return response.json({success: false, message: 'passwords do not match'});
                return next(createHttpError(401, 'Username or password is incorrect'));
            }
        });

        return next(createHttpError(500, 'Server error'));
    } catch (err) {
        return next(createHttpError(500, err.message));
    }

})

// Create account
router.post('/auth/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password ) {
        return next(createHttpError(400, 'Missing required fields'));
    }

    const usernameTaken = await User.findById(posterId);
    if (usernameTaken) {
      return next(createHttpError(409, 'Username taken. Please choose another username.'));
    }

    // // Reference: https://medium.com/@arunchaitanya/salting-and-hashing-passwords-with-bcrypt-js-a-comprehensive-guide-f5e31de3c40c
    // const salt = await bcrypt.genSalt(10);
    // const hashedAndSaltedPassword = await bcrypt.hash(password, salt);

    // Reference: https://www.npmjs.com/package/bcrypt
    // const hashedAndSaltedPassword = "";
    // bcrypt.hash(password, saltRounds, function(err, hash) {
    //     hashedAndSaltedPassword = 
        
    // });

    // Reference: https://stackoverflow.com/a/48800914
    const hashedAndSaltedPassword = await bcrypt.hash(password, saltRounds)

    const newUser = new User({
        username,
        hashedAndSaltedPassword
        // Note: there is no need to save the salt into the DB manually: https://security.stackexchange.com/questions/184799/bcrypt-no-need-to-store-salt
    });
    const savedUser = await newUser.save();

    res.status(200).json("Created user with username " + username); // todo: return jwt token

    // // TODO: save actual images to backend
    // const { posterId, imageUrl, title, description, tags, width, height } = req.body;
    // if (!posterId || !imageUrl || !title || !description || !tags || !width || !height) {
    //   return next(createHttpError(400, 'Missing required fields'));
    // }
    // if (!isObjectIdOrHexString(posterId)) {
    //   return next(createHttpError(404, `Invalid user id`));
    // }
    
    // const newImage = new Image({
    //   posterId,
    //   imageUrl,
    //   title,
    //   description,
    //   tags,
    //   comments: [],
    //   userLikes: [],
    //   width,
    //   height,
    //   inPlatformGallery: false
    // });
    // const savedImage = await newImage.save();

    // res.status(200).json(savedImage);
  } catch (err) {
    return next(createHttpError(500, err.message));
  }
});


export default router;