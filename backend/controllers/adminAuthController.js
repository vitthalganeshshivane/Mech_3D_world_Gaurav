const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { getJwtSecret } = require('../middleware/auth');

function signAdminToken(admin) {
  return jwt.sign(
    { sub: admin._id.toString(), role: 'admin', email: admin.email },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!admin) {
      return sendError(res, 'Invalid administrator credentials.', 401);
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Invalid administrator credentials.', 401);
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);

    return sendSuccess(res, {
      token,
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
        mustChangePassword: admin.mustChangePassword,
        lastLoginAt: admin.lastLoginAt,
      },
    }, 'Administrator login successful.');
  } catch (err) {
    next(err);
  }
}

async function getAdminMe(req, res) {
  return sendSuccess(res, {
    admin: {
      id: req.admin._id,
      fullName: req.admin.fullName,
      email: req.admin.email,
      role: req.admin.role,
      mustChangePassword: req.admin.mustChangePassword,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
}

async function changeAdminPassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+passwordHash');

    const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect.', 400);
    }

    const salt = await bcrypt.genSalt(12);
    admin.passwordHash = await bcrypt.hash(newPassword, salt);
    admin.mustChangePassword = false;
    await admin.save();

    return sendSuccess(res, { mustChangePassword: false }, 'Administrator password updated successfully.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  loginAdmin,
  getAdminMe,
  changeAdminPassword,
};
