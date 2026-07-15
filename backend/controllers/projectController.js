const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

const getValidManager = async (managerId) => {
  if (!managerId) return null;
  return User.findOne({ _id: managerId, role: 'manager', isActive: true });
};

const getValidMemberIds = async (memberIds = []) => {
  if (!Array.isArray(memberIds)) {
    return { validIds: [], invalidCount: 0 };
  }

  if (memberIds.length === 0) {
    return { validIds: [], invalidCount: 0 };
  }

  const uniqueIds = [...new Set(memberIds.map((id) => id.toString()))];
  const members = await User.find({
    _id: { $in: uniqueIds },
    role: 'employee',
    isActive: true,
  }).select('_id');

  const validIds = members.map((member) => member._id.toString());
  return {
    validIds,
    invalidCount: uniqueIds.length - validIds.length,
  };
};

// @desc    Create project
// @route   POST /api/projects
// @access  Admin only
const createProject = async (req, res) => {
  try {
    const { name, description, manager, members, deadline } = req.body;

    if (!name || !manager) {
      return res.status(400).json({ message: 'Project name and manager are required' });
    }

    const managerUser = await getValidManager(manager);
    if (!managerUser) {
      return res.status(400).json({ message: 'Please assign an active manager to this project' });
    }

    const { validIds, invalidCount } = await getValidMemberIds(members);
    if (invalidCount > 0) {
      return res.status(400).json({
        message: 'One or more selected members are invalid. Only active employees can join a project.',
      });
    }

    const project = await Project.create({
      name,
      description: description || '',
      manager,
      members: validIds,
      deadline: deadline || null,
      createdBy: req.user._id,
    });

    const populated = await Project.findById(project._id)
      .populate('manager', 'name email avatarColor role')
      .populate('members', 'name email avatarColor role isActive')
      .populate('createdBy', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Admin: all, Manager: their projects
const getProjects = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'manager') {
      query = { manager: req.user._id };
    }

    const projects = await Project.find(query)
      .populate('manager', 'name email avatarColor role')
      .populate('members', 'name email avatarColor role isActive')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Admin, Manager (if their project)
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('manager', 'name email avatarColor role department')
      .populate('members', 'name email avatarColor role department isActive')
      .populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role === 'manager' &&
      (!project.manager || project.manager._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ message: 'Access denied. Not your project.' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Admin, Manager (their own project, limited fields)
const updateProject = async (req, res) => {
  try {
    const { name, description, status, manager, members, deadline } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'manager') {
      if (!project.manager || project.manager.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only update your own projects' });
      }

      if (status) project.status = status;

      if (members !== undefined) {
        const { validIds, invalidCount } = await getValidMemberIds(members);
        if (invalidCount > 0) {
          return res.status(400).json({
            message:
              'One or more selected members are invalid. Only active employees can join a project.',
          });
        }
        project.members = validIds;
      }
    } else {
      if (name) project.name = name;
      if (description !== undefined) project.description = description;
      if (status) project.status = status;

      if (manager) {
        const managerUser = await getValidManager(manager);
        if (!managerUser) {
          return res.status(400).json({ message: 'Please assign an active manager to this project' });
        }
        project.manager = manager;
      }

      if (members !== undefined) {
        const { validIds, invalidCount } = await getValidMemberIds(members);
        if (invalidCount > 0) {
          return res.status(400).json({
            message:
              'One or more selected members are invalid. Only active employees can join a project.',
          });
        }
        project.members = validIds;
      }

      if (deadline !== undefined) project.deadline = deadline || null;
    }

    await project.save();

    const updated = await Project.findById(project._id)
      .populate('manager', 'name email avatarColor role')
      .populate('members', 'name email avatarColor role isActive')
      .populate('createdBy', 'name email');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Admin only
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: 'Project and all its tasks deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
