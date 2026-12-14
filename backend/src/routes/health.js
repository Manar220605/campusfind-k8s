const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// GET /api/health -> is the API up, and can it reach MySQL?
router.get('/', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', time: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'degraded', database: 'unavailable', time: new Date().toISOString() });
  }
});

module.exports = router;
