const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');

// @desc    Create task
// @route   POST /api/tasks
// @access  Admin, Manager
const createTask = async (req, res) => {
  try {
    const { title, description, priority, status, project, assignedTo, dueDate } = req.body;

    if (!title || !project) {
      return res.status(400).json({ message: 'Title and project are required' });
    }

    const proj = await Project.findById(project);
    if (!proj) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Manager can only create tasks in their own projects
    if (req.user.role === 'manager') {
      if (proj.manager.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only create tasks in your own projects' });
      }
    }

    if (assignedTo) {
      const assignee = await User.findOne({
        _id: assignedTo,
        role: 'employee',
        isActive: true,
      }).select('_id');

      if (!assignee) {
        return res.status(400).json({ message: 'Tasks can only be assigned to active employees' });
      }

      const isProjectMember = proj.members.some(
        (memberId) => memberId.toString() === assignedTo.toString()
      );

      if (!isProjectMember) {
        return res.status(400).json({ message: 'You can only assign tasks to employees in this project' });
      }
    }

    const task = await Task.create({
      title,
      description: description || '',
      priority: priority || 'medium',
      status: status || 'todo',
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      dueDate: dueDate || null,
    });

    const populated = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tasks
// @route   GET /api/tasks
// @access  Admin: all, Manager: their project tasks, Employee: assigned to them
const getTasks = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'manager') {
      const projects = await Project.find({ manager: req.user._id }).select('_id');
      const projectIds = projects.map((p) => p._id);
      query = { project: { $in: projectIds } };
    } else if (req.user.role === 'employee') {
      query = { assignedTo: req.user._id };
    }

    const tasks = await Task.find(query)
      .populate('project', 'name status')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tasks by project
// @route   GET /api/tasks/project/:projectId
// @access  Admin, Manager (their project)
const getTasksByProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role === 'manager' &&
      project.manager.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied. Not your project.' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Admin, Manager (their project tasks), Employee (status only)
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Employee can only update status
    if (req.user.role === 'employee') {
      if (task.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only update tasks assigned to you' });
      }
      if (req.body.status) task.status = req.body.status;
      const updated = await task.save();
      const populated = await Task.findById(updated._id)
        .populate('project', 'name')
        .populate('assignedTo', 'name email avatarColor')
        .populate('createdBy', 'name email');
      return res.json(populated);
    }

    // Manager can only update tasks in their projects
    if (req.user.role === 'manager') {
      const project = await Project.findById(task.project);
      if (!project || project.manager.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only update tasks in your own projects' });
      }
    }

    const { title, description, priority, status, assignedTo, dueDate } = req.body;

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    if (assignedTo !== undefined) {
      if (!assignedTo) {
        task.assignedTo = null;
      } else {
        const project = await Project.findById(task.project);
        const assignee = await User.findOne({
          _id: assignedTo,
          role: 'employee',
          isActive: true,
        }).select('_id');

        if (!assignee) {
          return res.status(400).json({ message: 'Tasks can only be assigned to active employees' });
        }

        const isProjectMember = project.members.some(
          (memberId) => memberId.toString() === assignedTo.toString()
        );

        if (!isProjectMember) {
          return res.status(400).json({ message: 'You can only assign tasks to employees in this project' });
        }

        task.assignedTo = assignedTo;
      }
    }
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    const updated = await task.save();
    const populated = await Task.findById(updated._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name email');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Admin only
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTasksByProject,
  updateTask,
  deleteTask,
};
