// routes/userRoutes.js

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, adminMiddleware } = require('../middlewares/authMiddleware');

// All routes here require authentication AND admin privileges

// GET /api/users
router.get('/', authMiddleware, adminMiddleware, userController.getAllUsers);

// GET /api/users/:id
router.get('/:id', authMiddleware, adminMiddleware, userController.getUserById);

// PUT /api/users/:id
router.put('/:id', authMiddleware, adminMiddleware, userController.updateUser);

// DELETE /api/users/:id
router.delete('/:id', authMiddleware, adminMiddleware, userController.deleteUser);

module.exports = router;