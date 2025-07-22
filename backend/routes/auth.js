import { Router } from 'express';
import createHttpError from 'http-errors';
import { User, UserPassword } from '../schemas/user.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
// import 'dotenv/config'; // https://www.npmjs.com/package/dotenv#how-do-i-use-dotenv-with-import
import authMiddleware from '../middlewares/authMiddleware.js'; // auth-part1
import ms from 'ms'

var router = Router();
const saltRounds = 10;
const ACCESS_TOKEN_EXPIRY = "1s"
const REFRESH_TOKEN_EXPIRY = "10s"
const ACCESS_TOKEN_EXPIRY_MS = ms(ACCESS_TOKEN_EXPIRY)
const REFRESH_TOKEN_EXPIRY_MS = ms(REFRESH_TOKEN_EXPIRY)

// TODO: fix tests due to updating some error codes and messages

const clearAuthCookies = (res) => {
    res.clearCookie('accessToken')
    res.clearCookie('refreshToken')
    res.clearCookie('authExpiry')
}

const cookieOptions = (maxAgeMs, httpOnly = true) => ({
    httpOnly,
    secure: true,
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
        return tokenObj.valid && tokenObj.expiry > currentTime;
    });

    await userPassword.save();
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
        const { username, password } = req.body;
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

        await removeExpiredRefreshTokens(userPassword, username);

        // store token in cookie and implement refreshToken https://www.wisp.blog/blog/ultimate-guide-to-securing-jwt-authentication-with-httponly-cookies#client-side-implementation
        const accessToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
        const refreshToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(refreshToken, saltRounds);
        userPassword.refreshTokens.push({
            token: hashedAndSaltedRefreshToken,
            expiry: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS),
            valid: true
        });
        await userPassword.save();

        setAuthCookies(res, accessToken, refreshToken)

        res.status(200).json({ user });
    } catch (err) {
        return next(createHttpError(500, err.message));
    }
});

router.post('/register', async (req, res, next) => {
    try {
        const { username, password } = req.body;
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

        const accessToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
        const refreshToken = jwt.sign({ userId: user._id, username: username }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(refreshToken, saltRounds)
        const newUserPassword = new UserPassword({
            user: user._id,
            password: hashedAndSaltedPassword,
            refreshTokens: [{
                token: hashedAndSaltedRefreshToken,
                expiry: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS),
                valid: true
            }]
        });
        await newUserPassword.save();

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

        let found = false
        for (const tokenObj of userPassword.refreshTokens) {
            if (tokenObj.valid &&
                tokenObj.expiry > new Date() &&
                await bcrypt.compare(refreshTokenToVerify, tokenObj.token)
            ) {
                tokenObj.valid = false
                found = true
                break
            }
        }

        if (!found) {
            return next(createHttpError(401, 'Your refresh token has expired - Invalid refresh token'));
        }

        // rotate refresh tokens
        const newRefreshToken = jwt.sign({ userId: payload.userId, username: payload.username }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })
        const hashedAndSaltedRefreshToken = await bcrypt.hash(newRefreshToken, saltRounds);
        userPassword.refreshTokens.push({
            token: hashedAndSaltedRefreshToken,
            expiry: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS),
            valid: true
        });

        await removeExpiredRefreshTokens(userPassword, payload.username);

        const newAccessToken = jwt.sign({ userId: payload.userId, username: payload.username }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });

        setAuthCookies(res, newAccessToken, newRefreshToken)

        res.status(200).json({ user });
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

            const payload = jwt.verify(refreshTokenToVerify, process.env.JWT_REFRESH_SECRET);
            console.log("JWT payload verified:", payload.username);

            const userPassword = await UserPassword.findOne({ user: payload.userId });
            console.log("UserPassword found:", !!userPassword);
            console.log("Number of refresh tokens:", userPassword?.refreshTokens?.length || 0);

            if (!userPassword) {
                return next(createHttpError(401, 'User password record not found'));
            }

            // Find and invalidate the matching refresh token
            console.log(`Found ${userPassword.refreshTokens.length} refresh tokens for user ${payload.username}`);

            for (const tokenObj of userPassword.refreshTokens) {
                if (tokenObj.valid &&
                    tokenObj.expiry > new Date() &&
                    await bcrypt.compare(refreshTokenToVerify, tokenObj.token)
                ) {
                    tokenObj.valid = false
                    break
                }
            }

            // whether or not we found match, we still remove expired refresh tokens
            await removeExpiredRefreshTokens(userPassword, payload.username);
        } else {
            console.log("No refresh token in cookies");
        }
    } catch (error) {
        console.error('Error in logout route:', error.message);
    } finally {
        clearAuthCookies(res)
        res.status(200).json({ message: 'Logged out successfully' });
    }
});

export default router;