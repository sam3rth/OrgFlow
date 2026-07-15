const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { getRandomAvatarColor } = require('../utils/avatarColors');

const getNormalizedEmail = (value) => value?.trim().toLowerCase();
const getBootstrapSecret = () =>
  process.env.ADMIN_BOOTSTRAP_SECRET || process.env.JWT_SECRET;

const getBootstrapStatus = async (req, res) => {
  try {
    const adminExists = Boolean(await User.exists({ role: 'admin' }));
    res.json({ bootstrapRequired: !adminExists });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const bootstrapAdmin = async (req, res) => {
  try {
    const { name, password, department, bootstrapSecret } = req.body;
    const email = getNormalizedEmail(req.body.email);

    if (!name || !email || !password || !bootstrapSecret) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const adminExists = Boolean(await User.exists({ role: 'admin' }));
    if (adminExists) {
      return res.status(403).json({ message: 'Workspace setup is already complete' });
    }

    if (bootstrapSecret !== getBootstrapSecret()) {
      return res.status(401).json({ message: 'Invalid bootstrap secret' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'admin',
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
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    res.status(403).json({
      message:
        'Self-registration is disabled. Contact your workspace administrator for access.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { password } = req.body;
    const email = getNormalizedEmail(req.body.email);

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Your account has been deactivated. Contact admin.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      avatarColor: user.avatarColor,
      isActive: user.isActive,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, department, password } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (department !== undefined) user.department = department;
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      department: updatedUser.department,
      avatarColor: updatedUser.avatarColor,
      token: generateToken(updatedUser._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  getBootstrapStatus,
  bootstrapAdmin,
};
