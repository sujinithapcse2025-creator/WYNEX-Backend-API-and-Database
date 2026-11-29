const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { validateCreateProject } = require('../middleware/validator');

router.post('/', validateCreateProject, projectController.createProject);
router.get('/', projectController.getAllProjects);
router.get('/:id', projectController.getProjectById);
router.delete('/:id', projectController.deleteProject);

module.exports = router;
