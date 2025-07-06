import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
import { User, UserPassword } from '../schemas/user.js';
import { isObjectIdOrHexString } from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import 'dotenv/config'; // https://www.npmjs.com/package/dotenv#how-do-i-use-dotenv-with-import
import authMiddleware from '../middlewares/authMiddleware.js'; // auth-part1

var router = Router();
const saltRounds = 10;

// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
router.get('/verify', authMiddleware, (req, res) => { // adding "authMiddleware" here AUTHENTICATES the user, ie. it ensures that only logged in users can access this route
    console.log("auth verify rout started"); // this line will not run if user is not logged in, instead the authMiddleware.js file will return 403 (no token provided) or 401 (invalid token).
    console.log("auth.js req.user: ", req.user);
    console.log("auth.js req.user.id: ", req.user.userId);

    // If your route needs to check if a logged in user should be allowed to perform an action, add something like this:
    // For example, if your route needs to check if a user is the owner of an image before allowing the user to delete the image, add something like this:
    // Sample authorization:
    // if (req.user.userId === image.ownerId) { // you are the owner
    //     // delete the image
    // } else { // you are not the owner
    //     // return (do not delete the image).
    // }


    res.status(200).json({valid: true, jwtUserPayload: req.user});
})

// Login to an account
router.post('/login', async (req, res, next) => { // the json web token isn't sent here right? this needs to return a jwt token
    try {
        const { username, password }  = req.body;
        console.log("Looking for user:", username);


        if (!username || !password ) {
            return next(createHttpError(400, 'Missing required fields'));
        }

        const user = await User.findOne({username})

        if (!user) {
            return next(createHttpError(401, '!user therefore Username or password is incorrect.'));
        }
        console.log("Found user:", user);
        console.log("Looking for userPassword with user ID:", user._id);


        const userPassword = await UserPassword.findOne({user: user._id});
        console.log("Found userPassword:", userPassword);
        if (!userPassword || !userPassword.password) {
            return next(createHttpError(401, '!userPassword or !userPassword.password therefore username or password is incorrect.')); // User does not exist, however, for security reasons, do not tell the frontend that.
        }
        console.log("user.password (in db)" + userPassword.password);

        // // Reference: https://stackoverflow.com/a/40077486
        const same = await bcrypt.compare(req.body.password, userPassword.password);
        if (!same) return next(createHttpError(401, '!same - Username or password is incorrect'));
        var token = jwt.sign({ userId: user._id, user: username}, `secret-key-will-be-changed`, {expiresIn: '1h'});
        console.log("/auth/login issued this token: " + token);
        res.status(200).json({
            token: token,
            user: {
                _id: user._id,
                username: user.username,
                image: user.image,
                bio: user.bio
            }
        });

    } catch (err) {
        return next(createHttpError(500, err.message));
    }

});

// Create account
router.post('/register', async (req, res, next) => {
  try {
    console.log("/auth/register start");
    console.log(req.body);
    const { username, password } = req.body;
    if (!username || !password ) {
        return next(createHttpError(400, 'Missing required fields'));
    }

    const usernameTaken = await User.findOne({username});
    if (usernameTaken) {
        console.log("/auth/register - Username taken. Please choose another username.");
        return next(createHttpError(409, 'Username taken. Please choose another username.'));
    }
    console.log("/auth/register - username not taken, continuing [success]")

    // Reference: https://stackoverflow.com/a/48800914
    const hashedAndSaltedPassword = await bcrypt.hash(password, saltRounds)

    const newUser = new User({
        username,
        
    });
    const user = await newUser.save();

    const newUserPassword = new UserPassword({
        user: user._id,
        password: hashedAndSaltedPassword
        // Note: there is no need to save the salt into the DB manually: https://security.stackexchange.com/questions/184799/bcrypt-no-need-to-store-salt
    });
    const userPassword = await newUserPassword.save();

    console.log("/auth/register, saved user, now generating jwt token")

    // var token = jwt.sign({ userId: user._id, user: username}, ${process.env.JWT_SECRET}, {expiresIn: '1h'});
    var token = jwt.sign({ userId: user._id, user: username}, `secret-key-will-be-changed`, {expiresIn: '1h'});
    console.log("/auth/register - token generated, now returning 201");
    console.log("register: User saved:", user);
    console.log("register: UserPassword saved:", userPassword);
    console.log("token: " + token);

    res.status(201).json({
        token: token,
        user: {
            _id: user._id,
            username: user.username,
            image: user.image,
            bio: user.bio
        }
    });

  } catch (err) {
    return next(createHttpError(500, err.message));
  }
});


export default router;