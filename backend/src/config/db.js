import mysql from 'mysql2/promise';
import config from './index.js';
import logger from '../utils/logger.js';

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
});

export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    logger.info(`MySQL connected: ${config.db.host}:${config.db.port}/${config.db.name}`);
  } catch (err) {
    logger.error(`MySQL connection failed: ${err.message}`);
    throw err;
  }
}

export default pool;
