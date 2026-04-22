const Task = require('../models/Task');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const logger = require('../utils/logger');

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, due_date } = req.body;
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      due_date,
      user_id: req.user.id,
    });
    logger.info(`Task created: ${task.id} by ${req.user.email}`);
    return sendSuccess(res, { task }, 'Task created successfully', 201);
  } catch (err) {
    next(err);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, priority, search } = req.query;
    // Non-admin users only see their own tasks
    const user_id = req.user.role === 'admin' ? undefined : req.user.id;

    const { tasks, total } = await Task.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      priority,
      user_id,
      search,
    });

    return sendPaginated(res, tasks, total, page, limit, 'Tasks fetched');
  } catch (err) {
    next(err);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return sendError(res, 'Task not found', 404);

    // Non-admin can only view their own tasks
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return sendError(res, 'Forbidden', 403);
    }

    return sendSuccess(res, { task }, 'Task fetched');
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return sendError(res, 'Task not found', 404);

    if (req.user.role !== 'admin' && existing.user_id !== req.user.id) {
      return sendError(res, 'Forbidden', 403);
    }

    const task = await Task.update(req.params.id, req.body);
    logger.info(`Task updated: ${req.params.id} by ${req.user.email}`);
    return sendSuccess(res, { task }, 'Task updated successfully');
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return sendError(res, 'Task not found', 404);

    if (req.user.role !== 'admin' && existing.user_id !== req.user.id) {
      return sendError(res, 'Forbidden', 403);
    }

    await Task.delete(req.params.id);
    logger.info(`Task deleted: ${req.params.id} by ${req.user.email}`);
    return sendSuccess(res, {}, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
};

const getTaskStats = async (req, res, next) => {
  try {
    const user_id = req.user.role === 'admin' ? null : req.user.id;
    const stats = await Task.getStats(user_id);
    return sendSuccess(res, { stats }, 'Stats fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask, getTaskStats };
