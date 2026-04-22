const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../utils/logger');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findByEmail(email);
    if (existing) {
      return sendError(res, 'Email already registered', 409);
    }

    const user = await User.create({ name, email, password, role });

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const refreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await User.saveRefreshToken(user.id, refreshToken, refreshExpiry);

    logger.info(`New user registered: ${email}`);

    return sendSuccess(res, {
      user,
      accessToken,
      refreshToken,
    }, 'User registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    if (!user.is_active) {
      return sendError(res, 'Account deactivated. Contact admin.', 403);
    }

    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const refreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await User.saveRefreshToken(user.id, refreshToken, refreshExpiry);

    logger.info(`User logged in: ${email}`);

    const { password: _, ...userWithoutPassword } = user;

    return sendSuccess(res, {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return sendError(res, 'Refresh token required', 400);
    }

    const decoded = verifyRefreshToken(token);
    const storedToken = await User.findRefreshToken(token);

    if (!storedToken) {
      return sendError(res, 'Invalid or expired refresh token', 401);
    }

    if (!storedToken.is_active) {
      return sendError(res, 'Account deactivated', 403);
    }

    await User.deleteRefreshToken(token);

    const payload = { id: storedToken.uid, email: storedToken.email, role: storedToken.role };
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    const refreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await User.saveRefreshToken(storedToken.uid, newRefreshToken, refreshExpiry);

    return sendSuccess(res, {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    }, 'Token refreshed');
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return sendError(res, 'Invalid refresh token', 401);
    }
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (token) {
      await User.deleteRefreshToken(token);
    }
    logger.info(`User logged out: ${req.user.email}`);
    return sendSuccess(res, {}, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user }, 'Profile fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refreshToken, logout, getProfile };
