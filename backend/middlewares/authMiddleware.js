// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
import jwt from 'jsonwebtoken';
import { User, UserPassword } from '../schemas/user.js';
import createHttpError from 'http-errors';

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.accessToken;
  // console.log("authMiddleware is checking this token: " + token);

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
    return next(createHttpError(401, 'Invalid or expired token'));
  }

  // console.log("payload: ", payload);

  /*
    payload is
    {
    userId: '686b574d20516c91f8f1890b',
    username: 'a', // updated (previously: user)
    iat: 1752214113,
    exp: 1752217713,
    sessionId: mongoose.Types.ObjectId
    }
  */

  // check if user exists
  const user = await User.exists({ _id: payload.userId })
  if (!user) {
    // TODO: wrong message & status code?
    // return next(createHttpError(401, 'Expired Token - redirect to login page'))
    return next(createHttpError(404, 'User not found'))
  }

  const userPassword = await UserPassword.findOne({ user: payload.userId })
  if (!userPassword) {
    return next(createHttpError(404, 'User password record not found'));
  }

  const sessionExists = await UserPassword.exists({
    _id: userPassword._id,
    "refreshTokens._id": payload.sessionId,
    "refreshTokens.valid": true,
    "refreshTokens.expiry": {
      $gt: new Date()
    }
  })

  if (!sessionExists) {
    return next(createHttpError(401, "Session revoked or expired"))
  }

  req.user = payload;
  next();
};

export default authMiddleware;