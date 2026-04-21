import express from 'express';
const router = express.Router();
import {
  loginUser,
  registerUser,
  getUsers,
  deleteUser,
  createUser,
  getUserProfile,
  updateUserProfile,
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Profile routes (protected)
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Admin routes
router.route('/').post(protect, admin, createUser).get(protect, admin, getUsers);
router.route('/:id').delete(protect, admin, deleteUser);

export default router;