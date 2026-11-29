const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const {
  validateCreateTask,
  validateUpdateTask,
  validateTaskStatus
} = require('../middleware/validator');

// Task CRUD Endpoints
router.post('/', validateCreateTask, taskController.createTask);
router.get('/', taskController.getAllTasks);
router.get('/:id', taskController.getTaskById);
router.put('/:id', validateUpdateTask, taskController.updateTask);
router.patch('/:id/status', validateTaskStatus, taskController.updateTaskStatus);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
