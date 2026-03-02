const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const raw = req.header('Authorization') || req.header('authorization');
  console.log('auth header raw:', raw);
  const token = raw ? raw.split(' ')[1] : null;
  if (!token) {
    console.warn('No token provided');
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('token decoded:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT verify error:', err && err.message ? err.message : err);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = protect;