import pool from '../config/db.js';

export const SummaryLogModel = {
  async list({ limit = 100, endpointId = null } = {}) {
    if (endpointId) {
      const [rows] = await pool.query(
        'SELECT * FROM summary_logs WHERE endpoint_id = ? ORDER BY id DESC LIMIT ?',
        [endpointId, Number(limit)]
      );
      return rows;
    }
    const [rows] = await pool.query(
      'SELECT * FROM summary_logs ORDER BY id DESC LIMIT ?',
      [Number(limit)]
    );
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM summary_logs WHERE id = ? LIMIT 1', [id]
    );
    return rows[0] || null;
  },
  async create({ endpoint_id, original_data, ai_summary, response_status }) {
    const [result] = await pool.query(
      `INSERT INTO summary_logs (endpoint_id, original_data, ai_summary, response_status)
       VALUES (?, ?, ?, ?)`,
      [
        endpoint_id,
        typeof original_data === 'string' ? original_data : JSON.stringify(original_data),
        typeof ai_summary === 'string' ? ai_summary : JSON.stringify(ai_summary),
        response_status,
      ]
    );
    return this.findById(result.insertId);
  },
};
