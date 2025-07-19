import { Router } from 'express';
import { User, UserPassword, RefreshToken } from '../schemas/user.js';
import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import authMiddleware from '../middlewares/authMiddleware.js';

var router = Router();
const saltRounds = 10;

// Helper function to generate tokens
const generateTokens = async (userId, username, req) => {
    const accessToken = jwt.sign(
        { userId, user: username }, 
        process.env.JWT_SECRET, 
        { expiresIn: '15m' }
    );
    
    // Generate a cryptographically secure random refresh token
    const refreshToken = crypto.randomBytes(64).toString('hex');
    
    // Hash the refresh token before storing
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    
    // Store refresh token in database
    const refreshTokenDoc = new RefreshToken({
        user: userId,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip || req.connection.remoteAddress
    });
    
    await refreshTokenDoc.save();
    
    return { accessToken, refreshToken };
};

// Helper function to set refresh token cookie
const setRefreshTokenCookie = (res, refreshToken) => {
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/auth'
    });
};

// Helper function to hash refresh token
const hashRefreshToken = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

router.get('/verify', authMiddleware, (req, res) => {
    console.log("auth verify route started");
    res.status(200).json({valid: true, jwtUserPayload: req.user});
});

// Refresh token endpoint
router.post('/refresh', async (req, res, next) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        
        if (!refreshToken) {
            return next(createHttpError(401, 'No refresh token provided'));
        }

        // Hash the received token to compare with stored hash
        const tokenHash = hashRefreshToken(refreshToken);
        
        // Find the refresh token in database
        const storedToken = await RefreshToken.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() },
            isRevoked: false
        }).populate('user');

        if (!storedToken) {
            return next(createHttpError(401, 'Invalid or expired refresh token'));
        }

        // Check if user still exists
        const user = storedToken.user;
        if (!user) {
            return next(createHttpError(401, 'User no longer exists'));
        }

        // Revoke the old refresh token (rotation)
        storedToken.isRevoked = true;
        await storedToken.save();

        // Update user's last login time
        user.lastLoginAt = new Date();
        await user.save();

        // Generate new tokens
        const { accessToken, refreshToken: newRefreshToken } = await generateTokens(user._id, user.username, req);
        
        // Set new refresh token cookie
        setRefreshTokenCookie(res, newRefreshToken);

        res.status(200).json({
            token: accessToken,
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

// Login to an account
router.post('/login', async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return next(createHttpError(400, 'Missing required fields'));
        }

        const user = await User.findOne({username});
        if (!user) {
            return next(createHttpError(401, 'Username or password is incorrect.'));
        }

        const userPassword = await UserPassword.findOne({user: user._id});
        if (!userPassword || !userPassword.password) {
            return next(createHttpError(401, 'Username or password is incorrect.'));
        }

        const same = await bcrypt.compare(password, userPassword.password);
        if (!same) {
            return next(createHttpError(401, 'Username or password is incorrect'));
        }
        
        // Update user's last login time
        user.lastLoginAt = new Date();
        await user.save();

        // Generate both tokens
        const { accessToken, refreshToken } = await generateTokens(user._id, user.username, req);
        
        // Set refresh token as httpOnly cookie
        setRefreshTokenCookie(res, refreshToken);

        res.status(200).json({
            token: accessToken,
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

// Register account
router.post('/register', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return next(createHttpError(400, 'Missing required fields'));
        }

        const usernameTaken = await User.findOne({username});
        if (usernameTaken) {
            return next(createHttpError(409, 'Username taken. Please choose another username.'));
        }

        const hashedAndSaltedPassword = await bcrypt.hash(password, saltRounds);

        const newUser = new User({ username });
        const user = await newUser.save();

        const newUserPassword = new UserPassword({
            user: user._id,
            password: hashedAndSaltedPassword
        });
        await newUserPassword.save();

        // Generate both tokens
        const { accessToken, refreshToken } = await generateTokens(user._id, user.username, req);
        
        // Set refresh token as httpOnly cookie
        setRefreshTokenCookie(res, refreshToken);

        res.status(201).json({
            token: accessToken,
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

// Logout endpoint - revokes refresh token
router.post('/logout', async (req, res, next) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        
        if (refreshToken) {
            const tokenHash = hashRefreshToken(refreshToken);
            
            // Revoke the refresh token
            await RefreshToken.updateOne(
                { tokenHash },
                { isRevoked: true }
            );
        }
        
        res.clearCookie('refreshToken', { path: '/auth' });
        res.status(200).json({ message: 'Logged out successfully' });
        
    } catch (err) {
        return next(createHttpError(500, err.message));
    }
});

// Logout from all devices - revokes all refresh tokens for user
router.post('/logout-all', authMiddleware, async (req, res, next) => {
    try {
        // Revoke all refresh tokens for this user
        await RefreshToken.updateMany(
            { user: req.user.userId },
            { isRevoked: true }
        );
        
        res.clearCookie('refreshToken', { path: '/auth' });
        res.status(200).json({ message: 'Logged out from all devices' });
        
    } catch (err) {
        return next(createHttpError(500, err.message));
    }
});

export default router;