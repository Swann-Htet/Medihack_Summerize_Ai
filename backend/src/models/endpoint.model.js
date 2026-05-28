import pool from '../config/db.js';

export const EndpointModel = {
  async list() {
    const [rows] = await pool.query(
      'SELECT * FROM api_endpoints ORDER BY id DESC'
    );
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM api_endpoints WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },
  async create(data) {
    const {
      endpoint_name, get_url, put_url, api_key = null, auth_header = null,
      model_provider, model_name, prompt_template = null, status = 'active',
    } = data;
    const [result] = await pool.query(
      `INSERT INTO api_endpoints
       (endpoint_name, get_url, put_url, api_key, auth_header, model_provider, model_name, prompt_template, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [endpoint_name, get_url, put_url, api_key, auth_header, model_provider, model_name, prompt_template, status]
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
    await pool.query(
      `UPDATE api_endpoints SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return this.findById(id);
  },
  async remove(id) {
    const [result] = await pool.query('DELETE FROM api_endpoints WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
