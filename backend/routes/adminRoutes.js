import express from 'express';
const router = express.Router();
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  getDashboardStats,
} from '../controllers/adminController.js';
import {
  getAllExamsForAdmin,
  getExamSubmissionsForAdmin,
  updateExamAdmin,
} from '../controllers/examController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

// Protect all admin routes
router.use(protect, admin);

// ===== USER MANAGEMENT =====
router.route('/users').get(getAllUsers).post(createUser);
router.route('/users/:id').get(getUserById).put(updateUser).delete(deleteUser);

// ===== SUBJECT MANAGEMENT =====
router.route('/subjects').get(getSubjects).post(createSubject);
router.route('/subjects/:id').put(updateSubject).delete(deleteSubject);

// ===== EXAM MANAGEMENT =====
router.get('/exams', getAllExamsForAdmin);
router.route('/exams/:id').put(updateExamAdmin);
router.get('/exams/:examId/submissions', getExamSubmissionsForAdmin);

// ===== DASHBOARD =====
router.get('/stats', getDashboardStats);

export default router;
