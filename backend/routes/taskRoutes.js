const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { authMiddleware, checkRole } = require('../middleware/authMiddleware');


router.use(authMiddleware);


router.post('/', async (req, res) => {
    try {
        const task = new Task({
            title: req.body.title,
            description: req.body.description,
            userId: req.user.uid,
        });
        await task.save();
        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: 'Error creating task', error });
    }
});


router.get('/', async (req, res) => {
    try {
        const query = req.user.role === 'admin' ? {} : { userId: req.user.uid };
        const tasks = await Task.find(query);
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tasks', error });
    }
});


router.put('/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        
        if (task.userId !== req.user.uid && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden: You do not have permission to update this task.' });
        }
        const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTask);
    } catch (error) {
        res.status(400).json({ message: 'Error updating task', error });
    }
});


router.delete('/:id', checkRole(['admin']), async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting task', error });
    }
});

module.exports = router;