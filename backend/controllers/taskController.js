// controllers/taskController.js

const Task = require('../models/Task');
const mongoose = require('mongoose');

// Helper function for common task population
const populateTask = (query) => query
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

exports.getAllTasks = async (req, res) => {
    try {
        const { page = 1, limit = 10, priority, status, sortBy = 'createdAt', order = 'desc' } = req.query;

        const query = {};
        
        // Non-admin users only see tasks assigned to them
        if (req.user.role !== 'admin') {
            query.assignedTo = req.user._id;
        }

        if (priority && priority !== 'all') {
            query.priority = priority;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        const tasksQuery = Task.find(query);
        
        const tasks = await populateTask(tasksQuery)
            .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        const count = await Task.countDocuments(query);

        res.json({
            tasks,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            totalTasks: count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getTaskById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'Invalid Task ID' });
        }

        const task = await populateTask(Task.findById(req.params.id));

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Check authorization: must be admin OR assignedTo user
        if (req.user.role !== 'admin' && task.assignedTo?._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createTask = async (req, res) => {
    try {
        const { title, description, dueDate, priority, assignedTo } = req.body;

        if (!title || !description || !dueDate) {
            return res.status(400).json({ error: 'Title, description, and due date are required' });
        }

        const taskData = {
            title, description, dueDate,
            priority: priority || 'medium',
            createdBy: req.user._id
        };

        // If admin assigns task, use assignedTo, otherwise assign to self
        if (req.user.role === 'admin' && assignedTo) {
            taskData.assignedTo = assignedTo;
        } else {
            taskData.assignedTo = req.user._id;
        }

        const task = new Task(taskData);
        await task.save();

        const populatedTask = await populateTask(Task.findById(task._id));

        res.status(201).json(populatedTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && task.assignedTo?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied: Only Admin or Assigned User can update.' });
        }

        const { title, description, dueDate, priority, status, assignedTo } = req.body;

        // Update fields if provided
        if (title) task.title = title;
        if (description) task.description = description;
        if (dueDate) task.dueDate = dueDate;
        if (priority) task.priority = priority;
        if (status) task.status = status;
        
        // Only admin can reassign tasks
        if (req.user.role === 'admin' && assignedTo !== undefined) {
            task.assignedTo = assignedTo;
        }

        task.updatedAt = Date.now();
        await task.save();

        const updatedTask = await populateTask(Task.findById(task._id));

        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['pending', 'completed'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Check authorization: must be admin OR assignedTo user
        if (req.user.role !== 'admin' && task.assignedTo?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied' });
        }

        task.status = status;
        task.updatedAt = Date.now();
        await task.save();

        const updatedTask = await populateTask(Task.findById(task._id));
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateTaskPriority = async (req, res) => {
    try {
        const { priority } = req.body;

        if (!['low', 'medium', 'high', 'critical'].includes(priority)) {
            return res.status(400).json({ error: 'Invalid priority' });
        }

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Check authorization: must be admin OR assignedTo user
        if (req.user.role !== 'admin' && task.assignedTo?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied' });
        }

        task.priority = priority;
        task.updatedAt = Date.now();
        await task.save();

        const updatedTask = await populateTask(Task.findById(task._id));
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Check authorization: must be admin OR the user who created the task
        if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied: Only Admin or Creator can delete.' });
        }

        await Task.findByIdAndDelete(req.params.id);

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getTasksByPriority = async (req, res) => {
    try {
        const { priority } = req.params;

        const query = { priority };
        
        // Non-admin users only see tasks assigned to them
        if (req.user.role !== 'admin') {
            query.assignedTo = req.user._id;
        }

        const tasks = await populateTask(Task.find(query))
            .sort({ dueDate: 1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};