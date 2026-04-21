import Exam from '../models/Exam.js';
import Submission from '../models/Submission.js';
import Subject from '../models/Subject.js';

const toMinuteValue = (value) => {
    const date = new Date(value);
    date.setSeconds(0, 0);
    return date.getTime();
};

const serializeStudentExam = (exam) => ({
    id: exam._id,
    _id: exam._id,
    title: exam.title,
    subject: exam.subject,
    durationMinutes: exam.durationMinutes,
    startTime: exam.startTime,
    endTime: exam.endTime,
    description: exam.description,
    questionCount: exam.questions?.length || 0,
    questions: (exam.questions || []).map(question => ({
        _id: question._id,
        text: question.text,
        options: question.options,
        marks: question.marks || 1,
    })),
    createdBy: exam.createdBy,
});

const serializeSubmissionDetails = (submission) => {
    const examData = submission.exam;
    const questions = examData?.questions || [];
    const answersMap = submission.answers instanceof Map
        ? Object.fromEntries(submission.answers)
        : submission.answers || {};

    return {
        _id: submission._id,
        id: submission._id,
        exam: examData ? {
            _id: examData._id,
            id: examData._id,
            title: examData.title,
            subject: examData.subject,
            questions: questions.map(question => ({
                _id: question._id,
                text: question.text,
                options: question.options,
                correctAnswer: question.correctAnswer,
                marks: question.marks || 1,
            })),
        } : null,
        student: submission.student ? {
            _id: submission.student._id,
            id: submission.student._id,
            name: submission.student.name,
            email: submission.student.email,
        } : null,
        answers: answersMap,
        submittedAt: submission.submittedAt,
        isAutoGraded: submission.isAutoGraded,
        score: submission.score,
        totalMarks: submission.totalMarks,
        percentage: submission.percentage,
        grade: submission.grade,
        isPublished: submission.isPublished,
        timeSpent: submission.timeSpent,
    };
};

// @desc    Create a new exam
// @route   POST /api/exams
// @access  Private/Teacher
const createExam = async (req, res) => {
    try {
        const { title, subject, durationMinutes, startTime, endTime, description } = req.body;

        if (!title || !durationMinutes) {
            return res.status(400).json({ message: 'Title and duration are required' });
        }

        let subjectId = subject;

        if (!subjectId) {
            return res.status(400).json({ message: 'Subject is required' });
        }

        if (typeof subjectId === 'string') {
            if (!subjectId.match(/^[0-9a-fA-F]{24}$/)) {
                const foundSubject = await Subject.findOne({ name: subjectId });
                if (!foundSubject) {
                    return res.status(400).json({ message: 'Invalid subject. Please select an existing subject or create one first.' });
                }
                subjectId = foundSubject._id;
            } else {
                const foundSubject = await Subject.findById(subjectId);
                if (!foundSubject) {
                    return res.status(400).json({ message: 'Invalid subject ID. Please select a valid subject.' });
                }
            }
        }

        const exam = new Exam({
            title,
            subject: subjectId,
            durationMinutes,
            startTime,
            endTime,
            description,
            createdBy: req.user._id,
            questions: [],
            isPublished: false,
        });

        const createdExam = await exam.save();
        const populatedExam = await Exam.findById(createdExam._id).populate('subject').populate('createdBy', 'name');
        res.status(201).json(populatedExam);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get exams for teacher (all exams they can manage)
// @route   GET /api/exams/my-exams
// @access  Private/Teacher
const getTeacherExams = async (req, res) => {
    try {
        // Teachers can see all exams in the system (admin filters by their own, teachers see all)
        const query = req.user.role === 'admin' ? { createdBy: req.user._id } : {};
        
        const exams = await Exam.find(query).populate('subject').populate('createdBy', 'name');
        res.json(exams.map(exam => ({
            id: exam._id,
            _id: exam._id,
            title: exam.title,
            subject: exam.subject,
            durationMinutes: exam.durationMinutes,
            startTime: exam.startTime,
            endTime: exam.endTime,
            questions: exam.questions || [],
            questionCount: exam.questions.length,
            isPublished: exam.isPublished,
            description: exam.description,
            createdBy: exam.createdBy,
            createdAt: exam.createdAt
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all exams (publish status considered)
// @route   GET /api/exams
// @access  Private
const getAllExams = async (req, res) => {
    try {
        const exams = await Exam.find({ isPublished: true }).populate('createdBy', 'name').populate('subject');
        res.json(exams.map(exam => serializeStudentExam({
            ...exam.toObject(),
            createdBy: exam.createdBy,
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get available exams for a student (uncompleted)
// @route   GET /api/exams/available
// @access  Private/Student
const getAvailableExamsForStudent = async (req, res) => {
    try {
        const studentId = req.user._id;

        // 1. Find all exams the student has already submitted
        const submissions = await Submission.find({ student: studentId }).select('exam');
        const submittedExamIds = submissions.map(sub => sub.exam);

        // 2. Find all exams that are NOT in the submitted list
        const availableExams = await Exam.find({ _id: { $nin: submittedExamIds }, isPublished: true }).populate('createdBy', 'name').populate('subject');

        res.json(availableExams.map(exam => serializeStudentExam({
            ...exam.toObject(),
            createdBy: exam.createdBy,
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get submissions for a teacher's exams
// @route   GET /api/exams/submissions
// @access  Private/Teacher
const getSubmissionsForTeacher = async (req, res) => {
    try {
        const examQuery = req.user.role === 'admin' ? { createdBy: req.user._id } : {};
        const teacherExams = await Exam.find(examQuery).select('_id');
        const examIds = teacherExams.map(exam => exam._id);

        const submissions = await Submission.find({ exam: { $in: examIds } })
            .populate('student', 'name email')
            .populate({
                path: 'exam',
                select: 'title subject questions',
                populate: { path: 'subject', select: 'name' },
            });

        res.json(submissions.map(serializeSubmissionDetails));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get submissions for a student
// @route   GET /api/exams/my-results
// @access  Private
const getSubmissionsForStudent = async(req, res) => {
    try {
        const submissions = await Submission.find({ student: req.user._id }).populate('exam', 'title subject');
        res.json(submissions.map(sub => ({
            id: sub._id,
            exam: {
                id: sub.exam._id,
                title: sub.exam.title,
                subject: sub.exam.subject,
            },
            submittedAt: sub.submittedAt,
            score: sub.score,
            totalMarks: sub.totalMarks,
            percentage: sub.percentage,
            grade: sub.grade,
            isPublished: sub.isPublished,
            timeSpent: sub.timeSpent,
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete an exam
// @route   DELETE /api/exams/:id
// @access  Private/Teacher
const deleteExam = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        // Check if the user is the creator or an admin
        if (exam.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'User not authorized to delete this exam' });
        }

        // Cascade delete submissions
        await Submission.deleteMany({ exam: exam._id });
        await exam.deleteOne();

        res.json({ message: 'Exam and associated submissions removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit answers for an exam
// @route   POST /api/exams/:id/submit
// @access  Private/Student
const submitExam = async (req, res) => {
    try {
        const { answers, timeSpent } = req.body; // { "questionId1": "optionA", "questionId2": "optionC" }
        const examId = req.params.id;
        const studentId = req.user._id;

        const exam = await Exam.findById(examId);
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        // Check time window
        const now = toMinuteValue(new Date());
        if (exam.startTime && now < toMinuteValue(exam.startTime)) {
            return res.status(400).json({ message: 'Exam has not started yet' });
        }
        if (exam.endTime && now > toMinuteValue(exam.endTime)) {
            return res.status(400).json({ message: 'Exam time has ended' });
        }

        const existingSubmission = await Submission.findOne({ exam: examId, student: studentId });
        if (existingSubmission) {
            return res.status(400).json({ message: 'You have already submitted this exam' });
        }

        // Auto-Grading Logic
        let correctAnswers = 0;
        let totalMarks = 0;
        
        exam.questions.forEach(question => {
            totalMarks += (question.marks || 1);
            if (answers[question._id.toString()] === question.correctAnswer) {
                correctAnswers += (question.marks || 1);
            }
        });

        const percentage = totalMarks > 0 ? Math.round((correctAnswers / totalMarks) * 100) : 0;
        
        let grade = 'F';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B';
        else if (percentage >= 60) grade = 'C';
        else if (percentage >= 50) grade = 'D';

        const submission = await Submission.create({
            exam: examId,
            student: studentId,
            answers,
            timeSpent,
            isAutoGraded: true,
            score: correctAnswers,
            totalMarks,
            percentage,
            grade,
        });

        const populatedSubmission = await Submission.findById(submission._id).populate('exam', 'title');
        res.status(201).json(populatedSubmission);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Manually grade a submission
// @route   PUT /api/exams/submissions/:id/grade
// @access  Private/Teacher
const gradeSubmission = async (req, res) => {
    try {
        const { score, grade, isPublished } = req.body;
        const submission = await Submission.findById(req.params.id).populate('exam', 'createdBy');

        if (!submission) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        // Teachers and admins can grade from the management screens.
        if (!['teacher', 'admin'].includes(req.user.role)) {
            return res.status(403).json({ message: 'User not authorized to grade this submission' });
        }

        const numericScore = Number(score);
        if (Number.isNaN(numericScore) || numericScore < 0) {
            return res.status(400).json({ message: 'A valid score is required' });
        }

        const totalMarks = submission.totalMarks ?? 0;
        const percentage = totalMarks > 0 ? Math.round((numericScore / totalMarks) * 100) : 0;

        submission.score = numericScore;
        submission.percentage = percentage;
        submission.grade = grade;
        submission.isAutoGraded = false; // Manually graded
        if (isPublished !== undefined) {
            submission.isPublished = isPublished;
        }

        const updatedSubmission = await submission.save();
        res.json(updatedSubmission);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update an exam's questions
// @route   PUT /api/exams/:id/questions
// @access  Private/Teacher
const updateExamQuestions = async (req, res) => {
    try {
        const { questions } = req.body;
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        if (exam.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'User not authorized to update this exam' });
        }

        exam.questions = questions;
        const updatedExam = await exam.save();
        res.json(updatedExam);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all exams for admin
// @route   GET /api/admin/exams
// @access  Private/Admin
const getAllExamsForAdmin = async (req, res) => {
    try {
        const exams = await Exam.find()
            .populate('subject', 'name')
            .populate('createdBy', 'name email');

        res.json({
            data: exams.map(exam => ({
                _id: exam._id,
                title: exam.title,
                subject: exam.subject,
                createdBy: exam.createdBy,
                durationMinutes: exam.durationMinutes,
                startTime: exam.startTime,
                endTime: exam.endTime,
                isPublished: exam.isPublished,
                questions: exam.questions || [],
                questionCount: exam.questions?.length || 0,
                description: exam.description,
                createdAt: exam.createdAt,
            })),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get submissions for a specific exam
// @route   GET /api/admin/exams/:examId/submissions
// @access  Private/Admin
const getExamSubmissionsForAdmin = async (req, res) => {
    try {
        const { examId } = req.params;

        const submissions = await Submission.find({ exam: examId })
            .populate('student', 'name email')
            .populate({
                path: 'exam',
                select: 'title subject questions',
                populate: { path: 'subject', select: 'name' },
            });

        res.json({
            data: submissions.map(serializeSubmissionDetails),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update exam (admin)
// @route   PUT /api/admin/exams/:id
// @access  Private/Admin
const updateExamAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { isPublished, title, description, durationMinutes } = req.body;

        const exam = await Exam.findById(id);
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        if (isPublished !== undefined) exam.isPublished = isPublished;
        if (title) exam.title = title;
        if (description) exam.description = description;
        if (durationMinutes) exam.durationMinutes = durationMinutes;

        const updatedExam = await exam.save();
        const populatedExam = await Exam.findById(updatedExam._id)
            .populate('subject', 'name')
            .populate('createdBy', 'name');

        res.json(populatedExam);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { createExam, getTeacherExams, getAllExams, getAvailableExamsForStudent, getSubmissionsForTeacher, getSubmissionsForStudent, deleteExam, submitExam, gradeSubmission, updateExamQuestions, getAllExamsForAdmin, getExamSubmissionsForAdmin, updateExamAdmin };
