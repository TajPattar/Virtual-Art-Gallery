// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
import jwt from 'jsonwebtoken';
import { User } from '../schemas/user.js';
import createHttpError from 'http-errors';

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.accessToken;
  console.log("authMiddleware is checking this token: " + token);

  if (!token && req.authNotRequired) {
    req.user = null;
    return next()
  }
  if (!token) {
    return next(createHttpError(401, 'No token provided'))
  }
  let tokenToVerify;
  if (token.startsWith('Bearer ')) {
    tokenToVerify = token.split(' ')[1];
  } else {
    tokenToVerify = token;
  }

  // TODO: .env file for secret
  let payload
  try {
    payload = jwt.verify(tokenToVerify, process.env.JWT_SECRET)
  } catch (err) {
    console.log('JWT verification error:', err.message);
    return next(createHttpError(401, 'Expired Token - redirect to login page')); // TODO: update message: Invalid or expired token
  }

  /*
    payload is
    {
    userId: '686b574d20516c91f8f1890b',
    username: 'a', // updated (previously: user)
    iat: 1752214113,
    exp: 1752217713
    }
  */

  // check if user exists
  const user = await User.exists({ _id: payload.userId })
  if (!user) {
    // TODO: wrong message & status code?
    // return next(createHttpError(401, 'Expired Token - redirect to login page'))
    return next(createHttpError(404, 'User not found'))
  }

  req.user = payload;
  next();
};

export default authMiddleware;