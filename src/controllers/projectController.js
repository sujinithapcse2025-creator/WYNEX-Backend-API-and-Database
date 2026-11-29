/**
 * Project Controller - Project resource management
 */

const { randomUUID } = require('crypto');
const db = require('../database/db');

exports.createProject = (req, res) => {
  try {
    const { title, description = '', status = 'ACTIVE' } = req.body;
    const id = `proj-${randomUUID().substring(0, 8)}`;
    const now = new Date().toISOString();

    db.run(
      'INSERT INTO projects (id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title.trim(), description.trim(), status.toUpperCase(), now, now]
    );

    const project = db.get('SELECT * FROM projects WHERE id = ?', [id]);
    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllProjects = (req, res) => {
  try {
    const sql = `
      SELECT p.*, COUNT(t.id) as task_count
      FROM projects p
      LEFT JOIN tasks t ON p.id = t.project_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;
    const projects = db.query(sql);
    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProjectById = (req, res) => {
  try {
    const { id } = req.params;
    const project = db.get('SELECT * FROM projects WHERE id = ?', [id]);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const tasks = db.query('SELECT * FROM tasks WHERE project_id = ? ORDER BY created_at DESC', [id]);

    return res.status(200).json({
      success: true,
      data: {
        ...project,
        tasks
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteProject = (req, res) => {
  try {
    const { id } = req.params;
    const project = db.get('SELECT * FROM projects WHERE id = ?', [id]);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    db.run('DELETE FROM projects WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Project and associated tasks deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
