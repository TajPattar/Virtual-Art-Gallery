import { Router } from 'express';
import createHttpError from 'http-errors';
import { User, UserPassword } from '../schemas/user.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
// import 'dotenv/config'; // https://www.npmjs.com/package/dotenv#how-do-i-use-dotenv-with-import
import authMiddleware from '../middlewares/authMiddleware.js'; // auth-part1
import z from "zod";

var router = Router();
const saltRounds = 10;

async function removeExpiredRefreshTokens(userPassword, username) {
    console.log("remove start");
    const currentTime = new Date();
    const validTokens = [];
    const expiredTokens = [];
    const invalidTokens = [];

    userPassword.refreshTokens.forEach((tokenObj, index) => {
        console.log("token: " + index + " - " + tokenObj);
        if (!tokenObj.valid) {
            invalidTokens.push({ index, reason: 'marked as invalid', createdAt: tokenObj.createdAt });
        } else if (tokenObj.expiry <= currentTime) {
            expiredTokens.push({ index, reason: 'expired', expiry: tokenObj.expiry, createdAt: tokenObj.createdAt });
        } else {
            validTokens.push({ index, expiry: tokenObj.expiry, createdAt: tokenObj.createdAt });
        }
    });

    console.log(`Token cleanup for user ${username}:`);
    console.log(`- Valid tokens remaining: ${validTokens.length}`);
    console.log(`- Expired tokens removed: ${expiredTokens.length}`);
    console.log(`- Invalid tokens removed: ${invalidTokens.length}`);

    // Keep only valid and non-expired tokens
    userPassword.refreshTokens = userPassword.refreshTokens.filter(tokenObj => {
        return tokenObj.valid === true && tokenObj.expiry > currentTime;
    });

    await userPassword.save();
}

const Credentials = z.object({
    username: z.string().regex(new RegExp("^[0-9a-zA-Z_-]+$")),
    password: z.string()
});


// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
router.get('/verify', authMiddleware, async (req, res, next) => { // adding "authMiddleware" here AUTHENTICATES the user, ie. it ensures that only logged in users can access this route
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

    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return next(createHttpError(400, 'User not found'));
        }
        res.status(200).json({
            valid: true, 
            jwtUserPayload: req.user,
            user: {
                _id: req.user.userId,
                username: user.username,
                image: user.image,
                bio: user.bio,
                settings: user.settings
            }
        });
    } catch (error) {
        console.error('error fetching user data in verify route:', error);
        return next(createHttpError(500, 'server error'));
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return next(createHttpError(400, 'Missing required fields'));
        }
        if (!username || !password ) {
            return next(createHttpError(400, 'Missing required fields'));
        }

        try {
            Credentials.parse(req.body);
        } catch (err) {
            return next(createHttpError(400, err.message));
        }

        const user = await User.findOne({username})

        if (!user) {
            return next(createHttpError(401, '!user therefore Username or password is incorrect.'));
        }

        const userPassword = await UserPassword.findOne({ user: user._id });

        if (!userPassword || !userPassword.password) {
            return next(createHttpError(401, '!userPassword or !userPassword.password therefore username or password is incorrect.')); // User does not exist, however, for security reasons, do not tell the frontend that.
        }

        // Reference: https://stackoverflow.com/a/40077486
        const same = await bcrypt.compare(req.body.password, userPassword.password);
        if (!same) return next(createHttpError(401, '!same - Username or password is incorrect'));

        await removeExpiredRefreshTokens(userPassword, username);

        // store token in cookie and implement refreshToken https://www.wisp.blog/blog/ultimate-guide-to-securing-jwt-authentication-with-httponly-cookies#client-side-implementation
        const accessToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(refreshToken, saltRounds);
        userPassword.refreshTokens.push({
            token: hashedAndSaltedRefreshToken,
            expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            valid: true
        });
        await userPassword.save();

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000 // 15 minutes
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            // path: '/api/auth/refresh', // only sent to refresh endpoint
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(200).json({ // do not send the token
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

router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password ) {
        return next(createHttpError(400, 'Missing required fields'));
    }

    try {
        Credentials.parse(req.body);
    } catch (err) {
        return next(createHttpError(400, err.message));
    }

    const usernameTaken = await User.findOne({username});
    if (usernameTaken) {
        return next(createHttpError(409, 'Username taken. Please choose another username.'));
    }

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
    await newUserPassword.save();

    var token = jwt.sign({ userId: user._id, user: username}, process.env.JWT_SECRET, {expiresIn: '1h'});

    res.status(201).json({
        token: token,
        user: {
            _id: user._id,
            username: user.username,
            image: user.image,
            bio: user.bio
        }

        const usernameTaken = await User.findOne({ username });
        if (usernameTaken) {
            return next(createHttpError(409, 'Username taken. Please choose another username.'));
        }

        // Reference: https://stackoverflow.com/a/48800914
        const hashedAndSaltedPassword = await bcrypt.hash(password, saltRounds)

        const newUser = new User({
            username,
        });
        const user = await newUser.save();
        
        const accessToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(refreshToken, saltRounds)
        const newUserPassword = new UserPassword({
            user: user._id,
            password: hashedAndSaltedPassword,
            refreshTokens: [{
                token: hashedAndSaltedRefreshToken,
                expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                valid: true
            }]
            // Note: there is no need to save the salt into the DB manually: https://security.stackexchange.com/questions/184799/bcrypt-no-need-to-store-salt
        });
        const userPassword = await newUserPassword.save();

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000 // 15 minutes
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            // path: '/api/auth/refresh', // only sent to refresh endpoint
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(201).json({ // do not send the token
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

// https://www.wisp.blog/blog/ultimate-guide-to-securing-jwt-authentication-with-httponly-cookies#client-side-implementation
// except I decided to also store the hashed refreshToken in the database so that it can be marked as invalid once the user logs out.
router.post('/refresh', async (req, res, next) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return next(createHttpError(401, 'Refresh token required. You did not provide a refresh token.'));
        }

        let refreshTokenToVerify;
        if (refreshToken.startsWith('Bearer ')) {
            refreshTokenToVerify = refreshToken.split(' ')[1];
        } else {
            refreshTokenToVerify = refreshToken;
        }

        let payload;
        try {
            payload = jwt.verify(refreshTokenToVerify, process.env.JWT_REFRESH_SECRET);
        } catch (err) {
            console.log('JWT verification error:', err.message);
            return next(createHttpError(401, 'Invalid or expired token'));
        }

        const user = await User.findById(payload.userId);
        if (!user) {
            return next(createHttpError(401, 'User password record not found'));
        }

        // Next part is verifying that the token has not been marked as invalid within the database:
        const userPassword = await UserPassword.findOne({ user: payload.userId });
        if (!userPassword) {
            return next(createHttpError(401, 'User password record not found'));
        }
        
        let matchingTokenIndex = -1;
        let isTokenValid = false;
        
        for (let i = 0; i < userPassword.refreshTokens.length; i++) {
            const storedTokenObj = userPassword.refreshTokens[i];
            
            // Skip if token is marked as invalid or expired
            if (!storedTokenObj.valid || storedTokenObj.expiry <= new Date()) {
                console.log(`Skipping token at index ${i}: valid=${storedTokenObj.valid}, expired=${storedTokenObj.expiry <= new Date()}`);
                continue;
            }

            // Compare the provided token with the hashed token in database
            try {
                const tokenMatches = bcrypt.compareSync(refreshTokenToVerify, storedTokenObj.token);
                if (tokenMatches) {
                    matchingTokenIndex = i;
                    isTokenValid = true;
                    console.log(`Found matching refresh token at index ${i}`);
                    break;
                }
            } catch (err) {
                console.log(`It is not this token - Error comparing token at index ${i}`);
                continue;
            }
        }

        if (!isTokenValid || matchingTokenIndex === -1) {
            console.log('Refresh token not found in database or invalid');
            return next(createHttpError(401, 'Your refresh token has expired - Invalid refresh token'));
        }

        const accessToken = jwt.sign(
            { userId: payload.userId, username: payload.username }, 
            process.env.JWT_SECRET, 
            { expiresIn: '15m' }
        );

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.status(200).json({
            user: {
                _id: user._id,
                username: user.username,
                image: user.image,
                bio: user.bio
            }
        });
    } catch (error) {
        console.error('Error in refresh route:', error);
        return next(createHttpError(500, 'Server error during token refresh'));
    }
})

router.post('/logout', async (req, res, next) => {
    console.log("logout started");
    try {
        const refreshToken = req.cookies.refreshToken;
        console.log("refreshToken exists:", !!refreshToken);
        
        if (refreshToken) {
            let refreshTokenToVerify;
            if (refreshToken.startsWith('Bearer ')) {
                refreshTokenToVerify = refreshToken.split(' ')[1];
            } else {
                refreshTokenToVerify = refreshToken;
            }

            try {
                const payload = jwt.verify(refreshTokenToVerify, process.env.JWT_REFRESH_SECRET);
                console.log("JWT payload verified:", payload.username);

                const userPassword = await UserPassword.findOne({ user: payload.userId }); 
                console.log("UserPassword found:", !!userPassword);
                console.log("Number of refresh tokens:", userPassword?.refreshTokens?.length || 0);
                
                if (userPassword) {
                    // Find and invalidate the matching refresh token
                    console.log(`Found ${userPassword.refreshTokens.length} refresh tokens for user ${payload.username}`);
                    
                    let foundMatch = false;
                    
                    for (let i = 0; i < userPassword.refreshTokens.length; i++) {
                        const storedTokenObj = userPassword.refreshTokens[i];
                        console.log(`Checking token at index ${i}: valid=${storedTokenObj.valid}, expired=${storedTokenObj.expiry <= new Date()}`);
                        
                        if (!storedTokenObj.valid || storedTokenObj.expiry <= new Date()) {
                            console.log(`Skipping token at index ${i} - invalid or expired`);
                            continue;
                        }

                        try {
                            const tokenMatches = bcrypt.compareSync(refreshTokenToVerify, storedTokenObj.token);
                            console.log(`Token comparison at index ${i}: ${tokenMatches}`);
                            
                            if (tokenMatches) {
                                console.log(`MATCH FOUND. Invalidating refresh token at index ${i} for user ${payload.username}`);
                                userPassword.refreshTokens[i].valid = false;
                                await userPassword.save();
                                console.log("logout - just about to start removing expired refresh tokens");
                                await removeExpiredRefreshTokens(userPassword, payload.username);
                                foundMatch = true;
                                break;
                            }
                        } catch (err) {
                            console.log(`Error comparing token during logout at index ${i}:`, err.message);
                            continue;
                        }
                    }
                    
                    if (!foundMatch) {
                        console.log("NO MATCHING TOKEN FOUND - removeExpiredRefreshTokens not called");
                        console.log("Still calling removeExpiredRefreshTokens to clean up...");
                        await removeExpiredRefreshTokens(userPassword, payload.username);
                    }
                }
            } catch (err) {
                console.log('JWT verification error during logout:', err.message);
            }
        } else {
            console.log("No refresh token in cookies");
        }
        
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Error in logout route:', error);
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
        res.status(200).json({ message: 'Logged out successfully' });
    }
});

export default router;
