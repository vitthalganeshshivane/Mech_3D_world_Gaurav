const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { getJwtSecret } = require('../middleware/auth');

function signCustomerToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: 'customer', email: user.email },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function registerCustomer(req, res, next) {
  try {
    const { fullName, email, mobile, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMobile = mobile.trim();

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return sendError(res, 'An account with this email address already exists.', 409);
    }

    const existingMobile = await User.findOne({ mobile: normalizedMobile });
    if (existingMobile) {
      return sendError(res, 'An account with this mobile number already exists.', 409);
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      mobile: normalizedMobile,
      passwordHash,
      role: 'customer',
    });

    const token = signCustomerToken(user);

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
      'Registration successful.',
      201
    );
  } catch (err) {
    next(err);
  }
}

async function loginCustomer(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user || !user.isActive) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const token = signCustomerToken(user);

    return sendSuccess(res, {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        createdAt: user.createdAt,
      },
    }, 'Login successful.');
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  return sendSuccess(res, {
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      mobile: req.user.mobile,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
}

async function updateProfile(req, res, next) {
  try {
    const { fullName, email, mobile } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMobile = mobile.trim();

    const duplicateEmail = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    });
    if (duplicateEmail) {
      return sendError(res, 'This email address is already in use.', 409);
    }

    const duplicateMobile = await User.findOne({
      mobile: normalizedMobile,
      _id: { $ne: req.user._id },
    });
    if (duplicateMobile) {
      return sendError(res, 'This mobile number is already in use.', 409);
    }

    req.user.fullName = fullName.trim();
    req.user.email = normalizedEmail;
    req.user.mobile = normalizedMobile;
    await req.user.save();

    return sendSuccess(res, {
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        mobile: req.user.mobile,
        role: req.user.role,
      },
    }, 'Profile updated successfully.');
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect.', 400);
    }

    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    return sendSuccess(res, null, 'Password updated successfully.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  registerCustomer,
  loginCustomer,
  getMe,
  updateProfile,
  changePassword,
};
