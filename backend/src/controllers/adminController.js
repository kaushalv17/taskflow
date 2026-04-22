const User = require('../models/User');
const Task = require('../models/Task');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const { users, total } = await User.findAll({ page: parseInt(page), limit: parseInt(limit), search });
    return sendPaginated(res, users, total, page, limit, 'Users fetched');
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, is_active, role } = req.body;
    const user = await User.update(req.params.id, { name, is_active, role });
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user }, 'User updated');
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return sendError(res, 'Cannot delete your own account', 400);
    }
    const user = await User.delete(req.params.id);
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, {}, 'User deleted');
  } catch (err) {
    next(err);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const { users, total: totalUsers } = await User.findAll({ page: 1, limit: 1 });
    const taskStats = await Task.getStats();
    return sendSuccess(res, { totalUsers, taskStats }, 'Dashboard stats');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getDashboardStats };
