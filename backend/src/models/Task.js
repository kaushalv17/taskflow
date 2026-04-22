const { query } = require('../config/db');

const Task = {
  async create({ title, description, status = 'todo', priority = 'medium', due_date, user_id }) {
    const result = await query(
      `INSERT INTO tasks (title, description, status, priority, due_date, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description || null, status, priority, due_date || null, user_id]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await query(
      `SELECT t.*, u.name as owner_name, u.email as owner_email
       FROM tasks t JOIN users u ON t.user_id = u.id
       WHERE t.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  async findAll({ page = 1, limit = 10, status, priority, user_id, search = '' }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];
    let paramIndex = 1;

    if (user_id) {
      conditions.push(`t.user_id = $${paramIndex}`);
      values.push(user_id);
      paramIndex++;
    }
    if (status) {
      conditions.push(`t.status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }
    if (priority) {
      conditions.push(`t.priority = $${paramIndex}`);
      values.push(priority);
      paramIndex++;
    }
    if (search) {
      conditions.push(`(t.title ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM tasks t ${whereClause}`,
      values
    );

    const result = await query(
      `SELECT t.*, u.name as owner_name FROM tasks t
       JOIN users u ON t.user_id = u.id
       ${whereClause}
       ORDER BY t.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, limit, offset]
    );

    return { tasks: result.rows, total: parseInt(countResult.rows[0].count) };
  },

  async update(id, fields) {
    const allowedFields = ['title', 'description', 'status', 'priority', 'due_date'];
    const updates = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(fields)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (!updates.length) return null;

    values.push(id);
    const result = await query(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  async delete(id) {
    const result = await query(
      'DELETE FROM tasks WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0] || null;
  },

  async getStats(user_id = null) {
    const condition = user_id ? 'WHERE user_id = $1' : '';
    const values = user_id ? [user_id] : [];
    const result = await query(
      `SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'todo') as todo,
        COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress,
        COUNT(*) FILTER (WHERE status = 'done') as done,
        COUNT(*) FILTER (WHERE priority = 'high') as high_priority
       FROM tasks ${condition}`,
      values
    );
    return result.rows[0];
  },
};

module.exports = Task;
