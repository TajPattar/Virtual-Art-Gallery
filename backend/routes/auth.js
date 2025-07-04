import { Router } from 'express';
import { Image } from '../schemas/image.js';
import createHttpError from 'http-errors';
import { Gallery } from '../schemas/gallery.js';
import { User, UserPassword } from '../schemas/user.js';
import { isObjectIdOrHexString } from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import 'dotenv/config'; // https://www.npmjs.com/package/dotenv#how-do-i-use-dotenv-with-import
import authMiddleware from '../authMiddleware.js'; // auth-part1

var router = Router();
const saltRounds = 10;

// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
router.get('/protectedroutetest', authMiddleware, (req, res) => { // auth-part2
    // verify JWT
    // https://stackoverflow.com/questions/24000580/how-does-req-headers-authorization-get-set
    res.status(200).json("Your token is valid.");
    // if (verifyJwt(req.headers.authorization)) {
    //     // continue with process
    //     res.status(200).json("");
    // } else {
    //     // token invalid
    //     return next(createHttpError(401, 'Token invalid - Username or password is incorrect.'));
    // }
})


// Reference: https://www.geeksforgeeks.org/json-web-token-jwt/
// Reference: https://www.npmjs.com/package/jsonwebtoken#jwtverifytoken-secretorpublickey-options-callback
// function verifyJwt(token) {
//     try {
//         var decoded = jwt.verify(token, `${process.env.JWT_SECRET}`);
//       } catch(err) {
//         // token invalid
//         return false
//     }
//     // token valid
//     return true;
// }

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
        // bcrypt.compare(req.body.password, user.password, function(err, res) {
        //     if (err){
        //         // handle error
        //         return next(createHttpError(500, 'Server error'));
        //     }
        //     if (res) {
        //         // Send JWT

        //         // Reference: https://www.npmjs.com/package/jsonwebtoken
        //         // Reference: https://medium.com/@maison.moa/using-jwt-json-web-tokens-to-authorize-users-and-protect-api-routes-3e04a1453c3e
        //         var token = jwt.sign({ userId: user._id, user: username}, `${process.env.JWT_SECRET}`, {expiresIn: '1h'});
        //         res.status(200).json(token);
        //     } else {
        //         return next(createHttpError(401, 'Username or password is incorrect'));
        //     }
        // });
        // return next(createHttpError(500, 'Server error'));
        const same = await bcrypt.compare(req.body.password, userPassword.password);
        if (!same) return next(createHttpError(401, '!same - Username or password is incorrect'));
        var token = jwt.sign({ userId: user._id, user: username}, `secret-key-will-be-changed`, {expiresIn: '1h'});
        console.log("/auth/login issued this token: " + token);
        res.status(200).json({token: token});

    } catch (err) {
        return next(createHttpError(500, err.message));
    }

})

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
        console.log("/auth/register - username taken, returning 409");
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

    res.status(201).json({token: token});

  } catch (err) {
    return next(createHttpError(500, err.message));
  }
});


export default router;