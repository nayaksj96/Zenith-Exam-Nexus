import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Exam from '../models/Exam.js';
import Submission from '../models/Submission.js';

// ===== USER MANAGEMENT =====

// @desc    Get all users with pagination and search
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', role = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      };
    }
    if (role) {
      query.role = role;
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    res.json({
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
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

// @desc    Create a new user (Admin)
// @route   POST /api/admin/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Admin cannot create other admins via API (security)
    if (role === 'admin') {
      return res.status(400).json({ message: 'Cannot create admin users via API' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    const responseUser = await User.findById(user._id).select('-password');
    res.status(201).json(responseUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent changing own role or deleting own admin status
    if (user._id.equals(req.user._id) && role && role !== user.role) {
      return res.status(400).json({ message: 'Cannot modify your own role' });
    }

    // Prevent removing admin status from the last admin
    if (user.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Cannot remove the last admin user' });
      }
    }

    if (name) user.name = name;
    if (email) {
      const emailExists = await User.findOne({ email, _id: { $ne: user._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email;
    }
    if (role && ['student', 'teacher', 'admin'].includes(role)) {
      user.role = role;
    }

    const updatedUser = await user.save();
    const responseUser = await User.findById(updatedUser._id).select('-password');
    res.json(responseUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting self
    if (req.user._id.equals(user._id)) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Prevent deleting last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Cannot delete the last admin user' });
      }
    }

    // Cascade delete related data
    if (user.role === 'teacher') {
      const exams = await Exam.find({ createdBy: user._id });
      if (exams.length > 0) {
        const examIds = exams.map((e) => e._id);
        await Submission.deleteMany({ exam: { $in: examIds } });
        await Exam.deleteMany({ _id: { $in: examIds } });
      }
    } else if (user.role === 'student') {
      await Submission.deleteMany({ student: user._id });
    }

    await user.deleteOne();
    res.json({ message: 'User and associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===== SUBJECT MANAGEMENT =====

// @desc    Get all subjects
// @route   GET /api/admin/subjects
// @access  Private/Admin
const getSubjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = { name: { $regex: search, $options: 'i' } };
    }

    const total = await Subject.countDocuments(query);
    const subjects = await Subject.find(query)
      .populate('createdBy', 'name email')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    res.json({
      data: subjects,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create subject
// @route   POST /api/admin/subjects
// @access  Private/Admin
const createSubject = async (req, res) => {
  try {
    const { name, code, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Subject name is required' });
    }

    const subjectExists = await Subject.findOne({ name });
    if (subjectExists) {
      return res.status(400).json({ message: 'Subject already exists' });
    }

    const subject = await Subject.create({
      name,
      code,
      description,
      createdBy: req.user._id,
    });

    const populatedSubject = await Subject.findById(subject._id).populate(
      'createdBy',
      'name email'
    );
    res.status(201).json(populatedSubject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update subject
// @route   PUT /api/admin/subjects/:id
// @access  Private/Admin
const updateSubject = async (req, res) => {
  try {
    const { name, code, description } = req.body;
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (name) {
      const nameExists = await Subject.findOne({
        name,
        _id: { $ne: subject._id },
      });
      if (nameExists) {
        return res.status(400).json({ message: 'Subject name already exists' });
      }
      subject.name = name;
    }

    if (code) subject.code = code;
    if (description) subject.description = description;

    const updatedSubject = await subject.save();
    const populatedSubject = await Subject.findById(updatedSubject._id).populate(
      'createdBy',
      'name email'
    );
    res.json(populatedSubject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete subject
// @route   DELETE /api/admin/subjects/:id
// @access  Private/Admin
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Delete exams under this subject
    await Exam.deleteMany({ subject: subject._id });

    await subject.deleteOne();
    res.json({ message: 'Subject and associated exams deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===== DASHBOARD ANALYTICS =====

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const studentCount = await User.countDocuments({ role: 'student' });
    const teacherCount = await User.countDocuments({ role: 'teacher' });
    const totalExams = await Exam.countDocuments();
    const publishedExams = await Exam.countDocuments({ isPublished: true });
    const draftExams = totalExams - publishedExams;
    const totalSubmissions = await Submission.countDocuments();
    const totalSubjects = await Subject.countDocuments();

    // Calculate average score from all submissions
    const submissionsWithScores = await Submission.find({ percentage: { $ne: null } });
    const averageScore = submissionsWithScores.length > 0
      ? (submissionsWithScores.reduce((sum, sub) => sum + (sub.percentage || 0), 0) / submissionsWithScores.length).toFixed(2)
      : 0;

    res.json({
      totalUsers,
      studentCount,
      teacherCount,
      totalExams,
      publishedExams,
      draftExams,
      totalSubmissions,
      totalSubjects,
      averageScore: parseFloat(averageScore),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  // Users
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  // Subjects
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  // Stats
  getDashboardStats,
};
