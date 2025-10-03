// routes/taskRoutes.js

const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authMiddleware } = require('../middlewares/authMiddleware');

// All routes here require authentication

// GET /api/tasks (with pagination/filters)
router.get('/', authMiddleware, taskController.getAllTasks);

// POST /api/tasks
router.post('/', authMiddleware, taskController.createTask);

// GET /api/tasks/priority/:priority (for priority lists view)
router.get('/priority/:priority', authMiddleware, taskController.getTasksByPriority);

// GET /api/tasks/:id
router.get('/:id', authMiddleware, taskController.getTaskById);

// PUT /api/tasks/:id
router.put('/:id', authMiddleware, taskController.updateTask);

// PATCH /api/tasks/:id/status
router.patch('/:id/status', authMiddleware, taskController.updateTaskStatus);

// PATCH /api/tasks/:id/priority
router.patch('/:id/priority', authMiddleware, taskController.updateTaskPriority);

// DELETE /api/tasks/:id
router.delete('/:id', authMiddleware, taskController.deleteTask);

module.exports = router;