const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTasksByProject,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', protect, authorizeRoles('admin', 'manager'), createTask);
router.get('/', protect, getTasks);
router.get('/project/:projectId', protect, authorizeRoles('admin', 'manager'), getTasksByProject);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, authorizeRoles('admin'), deleteTask);

module.exports = router;