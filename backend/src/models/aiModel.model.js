import pool from '../config/db.js';

export const AiModelRegistry = {
  async list() {
    const [rows] = await pool.query('SELECT * FROM ai_models ORDER BY id DESC');
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM ai_models WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },
  async create({ provider_name, model_name, api_key = null, status = 'active' }) {
    const [result] = await pool.query(
      'INSERT INTO ai_models (provider_name, model_name, api_key, status) VALUES (?, ?, ?, ?)',
      [provider_name, model_name, api_key, status]
    );
    return this.findById(result.insertId);
  },
  async update(id, data) {
    const fields = [];
    const values = [];
    for (const [k, v] of Object.entries(data)) {
      fields.push(`${k} = ?`);
      values.push(v);
    }
    if (!fields.length) return this.findById(id);
    values.push(id);
    await pool.query(`UPDATE ai_models SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },
  async remove(id) {
    const [result] = await pool.query('DELETE FROM ai_models WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
