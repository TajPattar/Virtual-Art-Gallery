import jwt from 'jsonwebtoken';
import { User } from '../schemas/user.js';
import createHttpError from 'http-errors';

const authMiddleware = async (req, res, next) => {
  // Try to get token from Authorization header first
  let token = req.headers['authorization'];
  let tokenToVerify;

  if (token) {
    console.log("authMiddleware found token in header: " + token);
    
    if (token.startsWith('Bearer ')) {
      tokenToVerify = token.split(' ')[1];
    } else {
      tokenToVerify = token;
    }
  } else {
    // Fallback: check for access token in cookies
    tokenToVerify = req.cookies?.accessToken;
    console.log("authMiddleware checking cookie token: " + tokenToVerify);
  }

  if (!tokenToVerify) {
    return next(createHttpError(401, 'No token provided'));
  }

  let payload;
  try {
    payload = jwt.verify(tokenToVerify, process.env.JWT_SECRET);
  } catch (err) {
    console.log('JWT verification error:', err.message);
    return next(createHttpError(401, 'Invalid or expired token'));
  }

  // Check if user exists
  const user = await User.exists({ _id: payload.userId });
  if (!user) {
    return next(createHttpError(401, "Token no longer valid"));
  }

  req.user = payload;
  next();
};

export default authMiddleware;