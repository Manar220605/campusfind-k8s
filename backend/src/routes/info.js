const os = require('os');
const express = require('express');

const router = express.Router();

// GET /api/info -> which version is running, in which environment, on which Pod.
// APP_VERSION is baked into the image at build time (Dockerfile ARG).
// APP_ENV and WELCOME_MESSAGE come from a Kubernetes ConfigMap.
// The Pod name (hostname) changes on every request when several replicas run,
// which makes load balancing, scaling and rolling updates visible in the browser.
router.get('/', (req, res) => {
  res.json({
    app: 'CampusFind API',
    version: process.env.APP_VERSION || 'dev',
    environment: process.env.APP_ENV || 'local',
    message: process.env.WELCOME_MESSAGE || '',
    pod: os.hostname(),
    secretLoaded: Boolean(process.env.DB_PASSWORD), // never return the value itself
  });
});

module.exports = router;
