const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL client error:', error.message);
});

const checkPostgresConnection = async () => {
  try {
    await pool.query('SELECT 1');
    return 'connected';
  } catch (error) {
    return 'disconnected';
  }
};

module.exports = {
  pool,
  checkPostgresConnection,
};
