require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

// One shared connection pool for the whole application.
// All settings come from environment variables (see .env.example).
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'campusfind',
  waitForConnections: true,
  connectionLimit: 10,
  // Return DATE columns as "YYYY-MM-DD" strings (avoids timezone shifts).
  dateStrings: ['DATE'],
});

module.exports = pool;
