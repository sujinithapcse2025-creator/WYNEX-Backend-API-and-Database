const express = require('express');
const router = express.Router();
const db = require('../database/db');

router.get('/', (req, res) => {
  try {
    const projectCount = db.get('SELECT COUNT(*) as count FROM projects')?.count || 0;
    const taskCount = db.get('SELECT COUNT(*) as count FROM tasks')?.count || 0;

    res.status(200).json({
      status: 'healthy',
      service: 'SWYNEX Backend API',
      database: {
        engine: 'SQLite (Native Node.js)',
        status: 'connected',
        projects: projectCount,
        tasks: taskCount
      },
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({
      status: 'unhealthy',
      error: err.message
    });
  }
});

module.exports = router;
