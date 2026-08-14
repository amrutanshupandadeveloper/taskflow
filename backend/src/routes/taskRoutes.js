const express = require('express');
const router = express.Router();
const { validateTaskInput } = require('../middleware/validateTask');
const {
  getBoard,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  getTasksCountPerColumnHandler,
  getTasksByPriorityHandler
} = require('../controllers/taskController');

// Board & Task endpoints
router.get('/board', getBoard);
router.post('/tasks', validateTaskInput, createTask);
router.put('/tasks/:id', validateTaskInput, updateTask);
router.patch('/tasks/:id/move', moveTask);
router.delete('/tasks/:id', deleteTask);

// Custom SQL Query endpoints (Assessment requirement 2.5)
router.get('/analytics/tasks-per-column', getTasksCountPerColumnHandler);
router.get('/tasks/filtered-by-priority', getTasksByPriorityHandler);

module.exports = router;
