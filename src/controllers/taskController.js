/**
 * Task Controller - Complete Resource implementation with SQLite persistence
 */

const { randomUUID } = require('crypto');
const db = require('../database/db');

/**
 * POST /api/v1/tasks
 * Create a new task with validated inputs
 */
exports.createTask = (req, res) => {
  try {
    const {
      title,
      description = '',
      status = 'BACKLOG',
      priority = 'MEDIUM',
      assignee = null,
      dueDate = null,
      estimatedHours = 0,
      projectId = null
    } = req.body;

    const id = `tsk-${randomUUID().substring(0, 8)}`;
    const now = new Date().toISOString();

    const normalizedStatus = status.toUpperCase();
    const normalizedPriority = priority.toUpperCase();

    // Verify projectId if provided
    if (projectId) {
      const project = db.get('SELECT id FROM projects WHERE id = ?', [projectId]);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found',
          errors: [{ field: 'projectId', message: `Project with ID '${projectId}' does not exist` }]
        });
      }
    }

    db.run(
      `INSERT INTO tasks (id, project_id, title, description, status, priority, assignee, due_date, estimated_hours, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        projectId,
        title.trim(),
        description.trim(),
        normalizedStatus,
        normalizedPriority,
        assignee ? assignee.trim() : null,
        dueDate || null,
        Number(estimatedHours) || 0,
        now,
        now
      ]
    );

    const createdTask = db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: createdTask
    });
  } catch (err) {
    console.error('Error creating task:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while creating task',
      error: err.message
    });
  }
};

/**
 * GET /api/v1/tasks
 * Retrieve tasks with optional filtering by status, priority, projectId, search query
 */
exports.getAllTasks = (req, res) => {
  try {
    const { status, priority, projectId, search, sortBy = 'created_at', order = 'DESC' } = req.query;

    let sql = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(status.toUpperCase());
    }

    if (priority) {
      sql += ' AND priority = ?';
      params.push(priority.toUpperCase());
    }

    if (projectId) {
      sql += ' AND project_id = ?';
      params.push(projectId);
    }

    if (search) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Sanitize sort column and order
    const allowedSortColumns = ['title', 'status', 'priority', 'due_date', 'created_at', 'updated_at'];
    const sortCol = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    sql += ` ORDER BY ${sortCol} ${sortOrder}`;

    const tasks = db.query(sql, params);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (err) {
    console.error('Error retrieving tasks:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks',
      error: err.message
    });
  }
};

/**
 * GET /api/v1/tasks/:id
 * Retrieve a single task by ID
 */
exports.getTaskById = (req, res) => {
  try {
    const { id } = req.params;
    const task = db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: `Task with ID '${id}' was not found`
      });
    }

    return res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    console.error('Error retrieving task:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve task',
      error: err.message
    });
  }
};

/**
 * PUT /api/v1/tasks/:id
 * Update an existing task
 */
exports.updateTask = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Task with ID '${id}' was not found`
      });
    }

    const {
      title = existing.title,
      description = existing.description,
      status = existing.status,
      priority = existing.priority,
      assignee = existing.assignee,
      dueDate = existing.due_date,
      estimatedHours = existing.estimated_hours,
      projectId = existing.project_id
    } = req.body;

    const now = new Date().toISOString();

    db.run(
      `UPDATE tasks
       SET project_id = ?, title = ?, description = ?, status = ?, priority = ?, assignee = ?, due_date = ?, estimated_hours = ?, updated_at = ?
       WHERE id = ?`,
      [
        projectId,
        title ? title.trim() : existing.title,
        description !== undefined ? description.trim() : existing.description,
        status ? status.toUpperCase() : existing.status,
        priority ? priority.toUpperCase() : existing.priority,
        assignee !== undefined ? (assignee ? assignee.trim() : null) : existing.assignee,
        dueDate !== undefined ? dueDate : existing.due_date,
        estimatedHours !== undefined ? Number(estimatedHours) : existing.estimated_hours,
        now,
        id
      ]
    );

    const updated = db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updated
    });
  } catch (err) {
    console.error('Error updating task:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update task',
      error: err.message
    });
  }
};

/**
 * PATCH /api/v1/tasks/:id/status
 * Partial update: update status only
 */
exports.updateTaskStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existing = db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Task with ID '${id}' was not found`
      });
    }

    const normalizedStatus = status.toUpperCase();
    const now = new Date().toISOString();

    db.run('UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?', [normalizedStatus, now, id]);
    const updated = db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: `Task status updated to '${normalizedStatus}'`,
      data: updated
    });
  } catch (err) {
    console.error('Error updating task status:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update task status',
      error: err.message
    });
  }
};

/**
 * DELETE /api/v1/tasks/:id
 * Delete a task by ID
 */
exports.deleteTask = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Task with ID '${id}' was not found`
      });
    }

    db.run('DELETE FROM tasks WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: existing
    });
  } catch (err) {
    console.error('Error deleting task:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete task',
      error: err.message
    });
  }
};
