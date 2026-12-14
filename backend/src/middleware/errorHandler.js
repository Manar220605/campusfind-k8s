// Unknown /api route -> JSON 404.
function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler (Express 5 forwards async errors here automatically).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON in the request body.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }

  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.code || '', err.message);

  // MySQL not reachable / wrong credentials / missing database.
  const dbDown = ['ECONNREFUSED', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'];
  if (dbDown.includes(err.code)) {
    return res.status(503).json({ error: 'Database is unavailable. Please try again later.' });
  }

  res.status(500).json({ error: 'Something went wrong on the server.' });
}

module.exports = { notFound, errorHandler };
