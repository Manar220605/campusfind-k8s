require('dotenv').config({ quiet: true });
const express = require('express');
const pool = require('./config/db');
const itemsRouter = require('./routes/items');
const healthRouter = require('./routes/health');
const infoRouter = require('./routes/info');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/info', infoRouter);
app.use('/api/items', itemsRouter);

app.use('/api', notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

// Only start listening when run directly (keeps the app importable for tests).
if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`CampusFind API listening on http://localhost:${PORT}`);
    try {
      await pool.query('SELECT 1');
      console.log('MySQL connection OK.');
    } catch (err) {
      console.error(`MySQL connection FAILED: ${err.message}`);
      console.error('Check the DB_* values in backend/.env and that MySQL is running.');
    }
  });
}

module.exports = app;
