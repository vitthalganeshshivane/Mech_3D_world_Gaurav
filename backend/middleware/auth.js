const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { sendError } = require('../utils/apiResponse');

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return secret;
}

async function authenticateCustomer(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return sendError(res, 'Authentication required.', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'customer') {
      return sendError(res, 'Customer access required.', 403);
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      return sendError(res, 'Account not found or inactive.', 401);
    }

    req.user = user;
    req.authRole = 'customer';
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return sendError(res, 'Invalid or expired authentication token.', 401);
    }
    next(err);
  }
}

async function authenticateAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return sendError(res, 'Administrator authentication required.', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'admin') {
      return sendError(res, 'Administrator privileges required.', 403);
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      return sendError(res, 'Administrator account not found.', 401);
    }

    req.admin = admin;
    req.authRole = 'admin';
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return sendError(res, 'Invalid or expired administrator token.', 401);
    }
    next(err);
  }
}

async function authenticateAny(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return sendError(res, 'Authentication required.', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role === 'admin') {
      const admin = await Admin.findById(decoded.sub);
      if (!admin) return sendError(res, 'Administrator account not found.', 401);
      req.admin = admin;
      req.authRole = 'admin';
      return next();
    }

    if (decoded.role === 'customer') {
      const user = await User.findById(decoded.sub);
      if (!user || !user.isActive) return sendError(res, 'Account not found or inactive.', 401);
      req.user = user;
      req.authRole = 'customer';
      return next();
    }

    return sendError(res, 'Invalid authentication role.', 403);
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return sendError(res, 'Invalid or expired authentication token.', 401);
    }
    next(err);
  }
}

module.exports = {
  authenticateCustomer,
  authenticateAdmin,
  authenticateAny,
  getJwtSecret,
};
