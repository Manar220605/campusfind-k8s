// Runs db/init.sql (and optionally db/seed.sql) against MySQL.
//   npm run db:init   -> create database + table
//   npm run db:seed   -> same, plus demo rows (only if the table is empty)
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const withSeed = process.argv.includes('--seed');

  // No "database" option here: init.sql creates it.
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    await connection.query(fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8'));
    console.log('Database and "items" table are ready.');

    if (withSeed) {
      await connection.query(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
      console.log('Demo data loaded (skipped if the table already had rows).');
    }
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error('Database initialisation failed:', err.message);
  process.exit(1);
});
