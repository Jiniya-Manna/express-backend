const { Pool } = require('pg');

// Configure your PostgreSQL database connection
const pool = new Pool({
  user: 'postgres_user',
  host: 'localhost',
  database: 'assetManagement_db',
  password: 'password',
  port: 5432, // Default PostgreSQL port
});

module.exports = pool;
