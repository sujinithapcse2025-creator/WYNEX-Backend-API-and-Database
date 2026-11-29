/**
 * SWYNEX Technologies Internship - Task 2: Backend API and Database
 * Server Entrypoint
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const healthRoutes = require('./routes/healthRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const db = require('./database/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database
db.getInstance();

// Middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// API Routes
app.use('/health', healthRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/tasks', taskRoutes);

// Root Index route
app.get('/', (req, res) => {
  res.status(200).json({
    project: 'SWYNEX Technologies Internship - Task 2',
    name: 'TaskPulse Backend API & Database',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      projects: 'GET, POST /api/v1/projects',
      projectById: 'GET, DELETE /api/v1/projects/:id',
      tasks: 'GET, POST /api/v1/tasks',
      taskById: 'GET, PUT, DELETE /api/v1/tasks/:id',
      taskStatus: 'PATCH /api/v1/tasks/:id/status'
    },
    documentation: 'See README.md & docs/API_DOCUMENTATION.md'
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at ${req.method} ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start listening if run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`================================================`);
    console.log(`🚀 SWYNEX Backend API Server running on port ${PORT}`);
    console.log(`📡 Healthcheck: http://localhost:${PORT}/health`);
    console.log(`📋 Tasks API:   http://localhost:${PORT}/api/v1/tasks`);
    console.log(`================================================`);
  });
}

module.exports = app;
