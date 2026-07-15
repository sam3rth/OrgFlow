const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { getRandomAvatarColor } = require('../utils/avatarColors');

// @desc    Get all users
// @route   GET /api/users
// @access  Admin, Manager
const getAllUsers = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'manager') {
      query = {
        role: 'employee',
        isActive: true,
      };
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin only
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create user
// @route   POST /api/users
// @access  Admin only
const createUser = async (req, res) => {
  try {
    const { name, password, role, department } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'employee',
      department: department || '',
      avatarColor: getRandomAvatarColor(),
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      avatarColor: user.avatarColor,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role and department
// @route   PUT /api/users/:id
// @access  Admin only
const updateUser = async (req, res) => {
  try {
    const { role, department, isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isSelf = user._id.toString() === req.user._id.toString();

    if (isSelf && role && role !== user.role) {
      return res.status(400).json({ message: 'You cannot change your own role' });
    }

    if (isSelf && isActive === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own account' });
    }

    if (user.role === 'admin' && isActive === false) {
      const activeAdminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (activeAdminCount <= 1) {
        return res.status(400).json({ message: 'Cannot deactivate the last active admin' });
      }
    }

    if (role && role !== 'manager' && user.role === 'manager') {
      const managedProjects = await Project.countDocuments({ manager: user._id });
      if (managedProjects > 0) {
        return res.status(400).json({
          message:
            'This manager still owns projects. Reassign those projects before changing their role.',
        });
      }
    }

    if (role) user.role = role;
    if (department !== undefined) user.department = department;
    if (isActive !== undefined) user.isActive = isActive;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      department: updatedUser.department,
      isActive: updatedUser.isActive,
      avatarColor: updatedUser.avatarColor,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Admin only
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    if (user.role === 'admin') {
      const activeAdminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (user.isActive && activeAdminCount <= 1) {
        return res.status(400).json({ message: 'Cannot delete the last active admin' });
      }
    }

    const managedProjects = await Project.countDocuments({ manager: user._id });
    if (managedProjects > 0) {
      return res.status(400).json({
        message:
          'This user manages one or more projects. Reassign those projects before deleting the account.',
      });
    }

    await Project.updateMany({ members: user._id }, { $pull: { members: user._id } });
    await Task.updateMany({ assignedTo: user._id }, { $set: { assignedTo: null } });

    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
