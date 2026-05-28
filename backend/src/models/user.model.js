import pool from '../config/db.js';

export const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
  },
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, username, email, role, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },
  async create({ username, email, password, role = 'user' }) {
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, password, role]
    );
    return this.findById(result.insertId);
  },
  async list() {
    const [rows] = await pool.query(
      'SELECT id, username, email, role, created_at FROM users ORDER BY id DESC'
    );
    return rows;
  },
};
