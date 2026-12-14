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
  const server = app.listen(PORT, async () => {
    console.log(`CampusFind API listening on http://localhost:${PORT}`);
    try {
      await pool.query('SELECT 1');
      console.log('MySQL connection OK.');
    } catch (err) {
      console.error(`MySQL connection FAILED: ${err.message}`);
      console.error('Check the DB_* values in backend/.env and that MySQL is running.');
    }
  });

  // Graceful shutdown. Kubernetes (and "docker stop") send SIGTERM before
  // removing a container. Node.js running as PID 1 ignores it by default, so the
  // Pod would hang in "Terminating" until it is force-killed after 30 seconds.
  // Here we stop accepting new connections, finish the requests in progress,
  // close the MySQL pool and exit - scaling down and rolling updates take ~1 s.
  const shutdown = (signal) => {
    console.log(`${signal} received: shutting down gracefully...`);
    server.close(async () => {
      await pool.end().catch(() => {});
      console.log('HTTP server and MySQL pool closed. Bye.');
      process.exit(0);
    });
    server.closeIdleConnections();
    // Safety net: never take longer than 10 seconds.
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = app;
