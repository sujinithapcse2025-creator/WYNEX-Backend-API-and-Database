/**
 * Database Persistence Layer for TaskPulse
 * Implements native SQLite persistence with ACID compliance, foreign keys, and indexing.
 */

const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_FILE ? path.resolve(process.env.DB_FILE) : path.join(dataDir, 'taskpulse.db');

let dbInstance = null;

function initDatabase() {
  if (dbInstance) return dbInstance;

  try {
    const { DatabaseSync } = require('node:sqlite');
    dbInstance = new DatabaseSync(dbPath);

    // Enable foreign key constraints
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');

    // Initialize Schema
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('PLANNING', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        project_id TEXT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'BACKLOG' CHECK(status IN ('BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE')),
        priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK(priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
        assignee TEXT,
        due_date TEXT,
        estimated_hours REAL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
      CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
    `);

    console.log(`[DB] SQLite database initialized successfully at: ${dbPath}`);
  } catch (err) {
    console.error('[DB] Failed to initialize SQLite database:', err.message);
    throw err;
  }

  return dbInstance;
}

// Database helper utilities
const db = {
  getInstance: initDatabase,

  query(sql, params = []) {
    const instance = initDatabase();
    const stmt = instance.prepare(sql);
    return stmt.all(...params);
  },

  get(sql, params = []) {
    const instance = initDatabase();
    const stmt = instance.prepare(sql);
    return stmt.get(...params);
  },

  run(sql, params = []) {
    const instance = initDatabase();
    const stmt = instance.prepare(sql);
    return stmt.run(...params);
  },

  exec(sql) {
    const instance = initDatabase();
    return instance.exec(sql);
  }
};

module.exports = db;
