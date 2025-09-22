const jwt = require('jsonwebtoken');
const { User } = require('../models/sequelize');
const Logger = require('../utils/logger');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      Logger.logWarning('Authentication failed - no token provided', { url: req.url });
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      Logger.logWarning('Authentication failed - user not found', { userId: decoded.id });
      return res.status(401).json({ message: 'Token is not valid' });
    }

    Logger.logInfo('User authenticated', { userId: user.id, username: user.username });
    req.user = user;
    next();
  } catch (error) {
    Logger.logError('Authentication failed', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;
