const { query } = require('../config/db');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const User = {
  async create({ name, email, password, role = 'user' }) {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, is_active, created_at`,
      [name, email, hashedPassword, role]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  },

  async findById(id) {
    const result = await query(
      'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  },

  async findAll({ page = 1, limit = 10, search = '' }) {
    const offset = (page - 1) * limit;
    const searchParam = `%${search}%`;

    const countResult = await query(
      'SELECT COUNT(*) FROM users WHERE (name ILIKE $1 OR email ILIKE $1)',
      [searchParam]
    );

    const result = await query(
      `SELECT id, name, email, role, is_active, created_at FROM users
       WHERE (name ILIKE $1 OR email ILIKE $1)
       ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
      [searchParam, limit, offset]
    );

    return { users: result.rows, total: parseInt(countResult.rows[0].count) };
  },

  async update(id, fields) {
    const allowedFields = ['name', 'is_active', 'role'];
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
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, name, email, role, is_active, updated_at`,
      values
    );
    return result.rows[0] || null;
  },

  async delete(id) {
    const result = await query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0] || null;
  },

  async comparePassword(plainText, hashed) {
    return bcrypt.compare(plainText, hashed);
  },

  async saveRefreshToken(userId, token, expiresAt) {
    await query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [userId, token, expiresAt]
    );
  },

  async findRefreshToken(token) {
    const result = await query(
      `SELECT rt.*, u.id as uid, u.role, u.name, u.email, u.is_active
       FROM refresh_tokens rt
       JOIN users u ON rt.user_id = u.id
       WHERE rt.token = $1 AND rt.expires_at > NOW()`,
      [token]
    );
    return result.rows[0] || null;
  },

  async deleteRefreshToken(token) {
    await query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
  },

  async deleteAllRefreshTokens(userId) {
    await query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
  },
};

module.exports = User;
