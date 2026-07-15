const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', protect, authorizeRoles('admin'), createProject);
router.get('/', protect, authorizeRoles('admin', 'manager'), getProjects);
router.get('/:id', protect, authorizeRoles('admin', 'manager'), getProjectById);
router.put('/:id', protect, authorizeRoles('admin', 'manager'), updateProject);
router.delete('/:id', protect, authorizeRoles('admin'), deleteProject);

module.exports = router;
