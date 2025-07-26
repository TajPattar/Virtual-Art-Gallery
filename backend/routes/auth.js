import { Router } from 'express';
import createHttpError from 'http-errors';
import { User, UserPassword } from '../schemas/user.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import authMiddleware from '../middlewares/authMiddleware.js'; // auth-part1
import ms from 'ms'
import z from "zod";
import mongoose from 'mongoose';

var router = Router();
const saltRounds = 10;
const ACCESS_TOKEN_EXPIRY = "10m"
const REFRESH_TOKEN_EXPIRY = "3d"
const ACCESS_TOKEN_EXPIRY_MS = ms(ACCESS_TOKEN_EXPIRY)
const REFRESH_TOKEN_EXPIRY_MS = ms(REFRESH_TOKEN_EXPIRY)

// TODO: make a register zod object for registering user
// limit max chars, required symbols to make password secure, show frontend what they need to make password secure (add error message)
// currently both login/register routes use one zod object
// also maybe in register, make the user type the password twice to confirm -> can derive formErrors like how I used fieldErrors
const Credentials = z.object({
    username: z
        .string()
        .min(1, "Username is required")
        .regex(new RegExp("^[0-9a-zA-Z_-]+$")),
    password: z
        .string()
        .min(1, "Password is required")
});

// TODO: update messages to be more intuitive for frontend + fix tests if they break

const clearAuthCookies = (res) => {
    res.clearCookie('accessToken')
    res.clearCookie('refreshToken')
    res.clearCookie('authExpiry')
}

const cookieOptions = (maxAgeMs, httpOnly = true) => ({
    httpOnly,
    secure: process.env.NODE_ENV === "prod",
    sameSite: "strict",
    maxAge: maxAgeMs,
})

const setAuthCookies = (res, accessToken, refreshToken) => {
    const accessExpiresAt = Date.now() + ACCESS_TOKEN_EXPIRY_MS

    res.cookie('accessToken', accessToken, cookieOptions(ACCESS_TOKEN_EXPIRY_MS))
    res.cookie('refreshToken', refreshToken, cookieOptions(REFRESH_TOKEN_EXPIRY_MS))
    // authExpiry keeps track of access expiry for proactive refresh
    res.cookie("authExpiry", accessExpiresAt, cookieOptions(REFRESH_TOKEN_EXPIRY_MS, false))
}

async function removeExpiredRefreshTokens(userPassword) {
    const currentTime = new Date();
    userPassword.refreshTokens = userPassword.refreshTokens.filter(token =>
        token.valid && token.expiry > currentTime
    )
    await userPassword.save()
}

// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
router.get('/verify', authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return next(createHttpError(400, 'User not found'));
        }
        res.status(200).json({
            valid: true,
            jwtUserPayload: req.user,
            user
        });
    } catch (error) {
        console.error('error fetching user data in verify route:', error);
        return next(createHttpError(500, error.message));
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const zodResult = Credentials.safeParse(req.body)
        if (!zodResult.success) {
            const { fieldErrors } = z.flattenError(zodResult.error)
            return res.status(400).json({
                message: "Validation failed",
                fieldErrors,
            })
        }

        const { username, password } = zodResult.data
        if (!username || !password) {
            return next(createHttpError(400, 'Missing required fields'));
        }

        const user = await User.findOne({ username })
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

        await removeExpiredRefreshTokens(userPassword);


        // store token in cookie and implement refreshToken https://www.wisp.blog/blog/ultimate-guide-to-securing-jwt-authentication-with-httponly-cookies#client-side-implementation
        const sessionId = new mongoose.Types.ObjectId()
        const refreshToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(refreshToken, saltRounds);
        const accessToken = jwt.sign({ userId: user._id, username: username, sessionId }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });

        userPassword.refreshTokens.push({
            token: hashedAndSaltedRefreshToken,
            expiry: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS),
            valid: true,
            _id: sessionId
        });
        await userPassword.save()

        setAuthCookies(res, accessToken, refreshToken)

        res.status(200).json({ user });
    } catch (err) {
        return next(createHttpError(500, err.message));
    }
});

router.post('/register', async (req, res, next) => {
    try {
        const zodResult = Credentials.safeParse(req.body)
        if (!zodResult.success) {
            const { fieldErrors } = z.flattenError(zodResult.error)
            return res.status(400).json({
                message: "Validation failed",
                fieldErrors,
            })
        }

        const { username, password } = zodResult.data;
        if (!username || !password) {
            return next(createHttpError(400, 'Missing required fields'));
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
        const sessionId = new mongoose.Types.ObjectId()
        const accessToken = jwt.sign({ userId: user._id, username: username, sessionId }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
        const refreshToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(refreshToken, saltRounds)
        await UserPassword.create({
            user: user._id,
            password: hashedAndSaltedPassword,
            refreshTokens: [{
                token: hashedAndSaltedRefreshToken,
                expiry: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS),
                valid: true,
                _id: sessionId
            }]
        });

        setAuthCookies(res, accessToken, refreshToken)

        res.status(201).json({ user });
    } catch (err) {
        return next(createHttpError(500, err.message));
    }
});

// TODO: more user friendly error messages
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

        const userPassword = await UserPassword.findOne({ user: payload.userId });
        if (!userPassword) {
            return next(createHttpError(401, 'User password record not found'));
        }

        let foundTokenId = null
        for (const tokenObj of userPassword.refreshTokens) {
            if (tokenObj.valid &&
                tokenObj.expiry > new Date() &&
                await bcrypt.compare(refreshTokenToVerify, tokenObj.token)
            ) {
                foundTokenId = tokenObj._id
                break
            }
        }

        if (!foundTokenId) {
            return next(createHttpError(401, 'Your refresh token has expired - Invalid refresh token'));
        }

        const token = userPassword.refreshTokens.id(foundTokenId)
        if (token) {
            token.valid = false
            await userPassword.save()
        }

        // rotate refresh tokens
        const newRefreshToken = jwt.sign({ userId: payload.userId, username: payload.username }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })
        const sessionId = new mongoose.Types.ObjectId()
        const hashedAndSaltedRefreshToken = await bcrypt.hash(newRefreshToken, saltRounds);

        userPassword.refreshTokens.push({
            token: hashedAndSaltedRefreshToken,
            expiry: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS),
            valid: true,
            _id: sessionId
        });
        await userPassword.save()

        await removeExpiredRefreshTokens(userPassword);

        const newAccessToken = jwt.sign({ userId: payload.userId, username: payload.username, sessionId }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });

        setAuthCookies(res, newAccessToken, newRefreshToken)

        res.status(200).json({ user });
    } catch (error) {
        console.error('Error in refresh route:', error);
        return next(createHttpError(500, 'Server error during token refresh'));
    }
})

router.post('/logout', async (req, res, next) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        const accessToken = req.cookies.accessToken

        if (accessToken) {
            let accessTokenToVerify;
            if (accessToken.startsWith('Bearer ')) {
                accessTokenToVerify = accessToken.split(' ')[1];
            } else {
                accessTokenToVerify = accessToken;
            }

            try {
                const payload = jwt.verify(accessTokenToVerify, process.env.JWT_SECRET);
                const sessionId = payload.sessionId;

                if (sessionId) {
                    const userPassword = await UserPassword.findOne({ "refreshTokens._id": sessionId })

                    if (userPassword) {
                        const token = userPassword.refreshTokens.id(sessionId);
                        if (token) {
                            token.valid = false;
                            await userPassword.save();
                        }
                    }
                }
            } catch (err) {
                console.error(`${err.status} - ${err.message}`);
            }
        }

        if (refreshToken) {
            let refreshTokenToVerify;
            if (refreshToken.startsWith('Bearer ')) {
                refreshTokenToVerify = refreshToken.split(' ')[1];
            } else {
                refreshTokenToVerify = refreshToken;
            }

            const payload = jwt.verify(refreshTokenToVerify, process.env.JWT_REFRESH_SECRET);

            const userPassword = await UserPassword.findOne({ user: payload.userId });

            if (!userPassword) {
                return next(createHttpError(401, 'User password record not found'));
            }

            let foundTokenId
            for (const tokenObj of userPassword.refreshTokens) {
                if (tokenObj.valid &&
                    tokenObj.expiry > new Date() &&
                    await bcrypt.compare(refreshTokenToVerify, tokenObj.token)
                ) {
                    foundTokenId = tokenObj._id
                    break
                }
            }

            if (foundTokenId) {
                const token = userPassword.refreshTokens.id(foundTokenId)
                if (token) {
                    token.valid = false
                    await userPassword.save()
                }
            }
            // whether or not we found match, we still remove expired refresh tokens
            await removeExpiredRefreshTokens(userPassword);
        } else {
            // console.log("No refresh token in cookies");
        }
        clearAuthCookies(res)
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Error in logout route:', error.message);
        res.status(500).json({ message: error.message });
    }
});

export default router;
