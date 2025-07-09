// https://embed17.medium.com/protect-your-express-js-routes-a-simple-authentication-middleware-tutoria-cd720ef19cb3
import jwt from 'jsonwebtoken';

const authMiddleware = (req, res, next) => {
  const token = req.headers['authorization'];
  console.log("authMiddleware is checking this token: " + token);

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }
  let tokenToVerify;
  if (token.startsWith('Bearer ')) {
    tokenToVerify = token.split(' ')[1];
  } else {
    tokenToVerify = token;
  }

  jwt.verify(tokenToVerify, `secret-key-will-be-changed`, (err, decoded) => {
    if (err) {
      console.log('JWT verification error:', err.message);
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    req.user = decoded;
    console.log("authmiddleware req.user: ", req.user);
    next();
  });
};

export default authMiddleware;