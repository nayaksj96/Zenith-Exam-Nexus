import express from 'express';
const router = express.Router();
import {
    createExam,
    getAllExams,
    getTeacherExams,
    getAvailableExamsForStudent,
    getSubmissionsForTeacher,
    getSubmissionsForStudent,
    deleteExam,
    submitExam,
    gradeSubmission,
    updateExamQuestions
} from '../controllers/examController.js';
import { protect, teacher } from '../middleware/authMiddleware.js';

router.route('/')
    .post(protect, teacher, createExam)
    .get(protect, getAllExams); // General purpose, maybe for admins

router.get('/my-exams', protect, teacher, getTeacherExams);
router.get('/available', protect, getAvailableExamsForStudent);
router.get('/submissions', protect, teacher, getSubmissionsForTeacher);
router.get('/my-results', protect, getSubmissionsForStudent);

router.route('/:id')
    .delete(protect, teacher, deleteExam);

router.route('/:id/questions')
    .put(protect, teacher, updateExamQuestions);

router.route('/:id/submit')
    .post(protect, submitExam);

router.route('/submissions/:id/grade')
    .put(protect, teacher, gradeSubmission);


export default router;