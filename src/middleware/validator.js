/**
 * Request Validation Middleware for TaskPulse Resources
 * Enforces strict data types, required constraints, string length, and enum boundaries.
 */

const VALID_STATUSES = ['BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates request body for creating a new Task
 */
function validateCreateTask(req, res, next) {
  const errors = [];
  const { title, description, status, priority, dueDate, estimatedHours, projectId } = req.body;

  // 1. Title validation (Required, 3 - 100 characters)
  if (!title || typeof title !== 'string') {
    errors.push({ field: 'title', message: 'Title is required and must be a string' });
  } else if (title.trim().length < 3) {
    errors.push({ field: 'title', message: 'Title must be at least 3 characters long' });
  } else if (title.trim().length > 100) {
    errors.push({ field: 'title', message: 'Title cannot exceed 100 characters' });
  }

  // 2. Status validation (Optional, defaults to BACKLOG)
  if (status !== undefined) {
    if (typeof status !== 'string' || !VALID_STATUSES.includes(status.toUpperCase())) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`
      });
    }
  }

  // 3. Priority validation (Optional, defaults to MEDIUM)
  if (priority !== undefined) {
    if (typeof priority !== 'string' || !VALID_PRIORITIES.includes(priority.toUpperCase())) {
      errors.push({
        field: 'priority',
        message: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}`
      });
    }
  }

  // 4. Due Date validation (Optional, YYYY-MM-DD format)
  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    if (!ISO_DATE_REGEX.test(dueDate) || isNaN(Date.parse(dueDate))) {
      errors.push({
        field: 'dueDate',
        message: 'Due date must be a valid date in YYYY-MM-DD format'
      });
    }
  }

  // 5. Estimated Hours validation (Optional, 0 to 500)
  if (estimatedHours !== undefined && estimatedHours !== null) {
    const hours = Number(estimatedHours);
    if (isNaN(hours) || hours < 0 || hours > 500) {
      errors.push({
        field: 'estimatedHours',
        message: 'Estimated hours must be a number between 0 and 500'
      });
    }
  }

  // 6. Description length limit
  if (description !== undefined && typeof description === 'string' && description.length > 1000) {
    errors.push({
      field: 'description',
      message: 'Description cannot exceed 1000 characters'
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
}

/**
 * Validates request body for updating a Task (PUT)
 */
function validateUpdateTask(req, res, next) {
  const errors = [];
  const { title, status, priority, dueDate, estimatedHours, description } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 3) {
      errors.push({ field: 'title', message: 'Title must be at least 3 characters long' });
    } else if (title.trim().length > 100) {
      errors.push({ field: 'title', message: 'Title cannot exceed 100 characters' });
    }
  }

  if (status !== undefined) {
    if (typeof status !== 'string' || !VALID_STATUSES.includes(status.toUpperCase())) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`
      });
    }
  }

  if (priority !== undefined) {
    if (typeof priority !== 'string' || !VALID_PRIORITIES.includes(priority.toUpperCase())) {
      errors.push({
        field: 'priority',
        message: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}`
      });
    }
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    if (!ISO_DATE_REGEX.test(dueDate) || isNaN(Date.parse(dueDate))) {
      errors.push({
        field: 'dueDate',
        message: 'Due date must be a valid date in YYYY-MM-DD format'
      });
    }
  }

  if (estimatedHours !== undefined && estimatedHours !== null) {
    const hours = Number(estimatedHours);
    if (isNaN(hours) || hours < 0 || hours > 500) {
      errors.push({
        field: 'estimatedHours',
        message: 'Estimated hours must be a number between 0 and 500'
      });
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
}

/**
 * Validates status update (PATCH /api/v1/tasks/:id/status)
 */
function validateTaskStatus(req, res, next) {
  const { status } = req.body;
  if (!status || typeof status !== 'string' || !VALID_STATUSES.includes(status.toUpperCase())) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [
        {
          field: 'status',
          message: `Status is required and must be one of: ${VALID_STATUSES.join(', ')}`
        }
      ]
    });
  }
  next();
}

/**
 * Validates project creation
 */
function validateCreateProject(req, res, next) {
  const { title } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.push({ field: 'title', message: 'Project title is required (min 3 chars)' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
}

module.exports = {
  validateCreateTask,
  validateUpdateTask,
  validateTaskStatus,
  validateCreateProject,
  VALID_STATUSES,
  VALID_PRIORITIES
};
