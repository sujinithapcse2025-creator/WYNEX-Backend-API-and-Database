/**
 * Database Seeder Script
 * Run with: npm run seed
 */

const db = require('./db');

function seedDatabase() {
  console.log('[Seed] Starting database seeding...');

  // Initialize DB & clear existing test data
  db.run('DELETE FROM tasks;');
  db.run('DELETE FROM projects;');

  const now = new Date().toISOString();

  // Seed Projects
  const projects = [
    {
      id: 'proj-1',
      title: 'SWYNEX Cloud Platform',
      description: 'Enterprise agile project tracking and collaboration platform.',
      status: 'ACTIVE'
    },
    {
      id: 'proj-2',
      title: 'Mobile API Gateway',
      description: 'Microservice API gateway for mobile client applications.',
      status: 'PLANNING'
    }
  ];

  for (const p of projects) {
    db.run(
      'INSERT INTO projects (id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [p.id, p.title, p.description, p.status, now, now]
    );
  }

  // Seed Tasks
  const tasks = [
    {
      id: 'tsk-101',
      project_id: 'proj-1',
      title: 'Implement database persistence layer',
      description: 'Design SQLite tables with foreign keys and index optimization.',
      status: 'DONE',
      priority: 'HIGH',
      assignee: 'Alex Morgan',
      due_date: '2026-11-30',
      estimated_hours: 6
    },
    {
      id: 'tsk-102',
      project_id: 'proj-1',
      title: 'Create input validation middleware',
      description: 'Validate request payload fields, data types, and enum values.',
      status: 'IN_PROGRESS',
      priority: 'CRITICAL',
      assignee: 'Sujinitha',
      due_date: '2026-12-02',
      estimated_hours: 4.5
    },
    {
      id: 'tsk-103',
      project_id: 'proj-1',
      title: 'Build comprehensive automated test suite',
      description: 'Cover all CRUD operations and negative validation scenarios.',
      status: 'IN_REVIEW',
      priority: 'MEDIUM',
      assignee: 'Sam Chen',
      due_date: '2026-12-05',
      estimated_hours: 5
    },
    {
      id: 'tsk-104',
      project_id: 'proj-2',
      title: 'Setup API rate limiting & security headers',
      description: 'Integrate security policies for production deployments.',
      status: 'BACKLOG',
      priority: 'LOW',
      assignee: 'Alex Morgan',
      due_date: '2026-12-10',
      estimated_hours: 3
    }
  ];

  for (const t of tasks) {
    db.run(
      `INSERT INTO tasks (id, project_id, title, description, status, priority, assignee, due_date, estimated_hours, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [t.id, t.project_id, t.title, t.description, t.status, t.priority, t.assignee, t.due_date, t.estimated_hours, now, now]
    );
  }

  console.log(`[Seed] Seeded ${projects.length} projects and ${tasks.length} tasks successfully.`);
}

if (require.main === module) {
  seedDatabase();
  process.exit(0);
}

module.exports = seedDatabase;
