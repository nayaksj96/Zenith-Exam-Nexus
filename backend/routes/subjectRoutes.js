import express from 'express';
const router = express.Router();
import { protect, admin, teacher } from '../middleware/authMiddleware.js';
import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from '../controllers/adminController.js';

// Get all subjects (accessible to all authenticated users)
router.get('/', protect, getSubjects);

// Create, update, delete (only admin and teacher)
router.post('/', protect, teacher, createSubject);
router.put('/:id', protect, teacher, updateSubject);
router.delete('/:id', protect, admin, deleteSubject);

export default router;
