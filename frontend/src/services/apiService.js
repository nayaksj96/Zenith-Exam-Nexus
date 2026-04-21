const API_URL = 'http://localhost:5001/api';

const getAuthToken = () => {
    try {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : null;
    } catch (e) {
        console.error("Could not parse auth token from localStorage", e);
        return null;
    }
};

const request = async (endpoint, options = {}) => {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
};

const apiService = {
    // Auth
    login: (credentials) => request('/users/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    }),
    signup: (userData) => request('/users/register', {
        method: 'POST',
        body: JSON.stringify(userData),
    }),
    getProfile: () => request('/users/profile'),
    updateProfile: (userData) => request('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(userData),
    }),

    // Admin - Users
    getAllUsers: (page = 1, search = '', role = '') => 
        request(`/admin/users?page=${page}&search=${search}&role=${role}`),
    getUserById: (userId) => request(`/admin/users/${userId}`),
    createUserByAdmin: (userData) => request('/admin/users', {
        method: 'POST',
        body: JSON.stringify(userData),
    }),
    updateUser: (userId, userData) => request(`/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(userData),
    }),
    deleteUserByAdmin: (userId) => request(`/admin/users/${userId}`, {
        method: 'DELETE',
    }),

    // Admin - Subjects
    getSubjects: (page = 1, search = '') => 
        request(`/subjects?page=${page}&search=${search}`),
    createSubject: (subjectData) => request('/admin/subjects', {
        method: 'POST',
        body: JSON.stringify(subjectData),
    }),
    updateSubject: (subjectId, subjectData) => request(`/admin/subjects/${subjectId}`, {
        method: 'PUT',
        body: JSON.stringify(subjectData),
    }),
    deleteSubject: (subjectId) => request(`/admin/subjects/${subjectId}`, {
        method: 'DELETE',
    }),

    // Admin - Dashboard
    getDashboardStats: () => request('/admin/stats'),
    getAdminExams: () => request('/admin/exams'),

    // Admin - Exams
    getExamSubmissions: (examId) => request(`/admin/exams/${examId}/submissions`),
    updateExam: (examId, examData) => request(`/admin/exams/${examId}`, {
        method: 'PUT',
        body: JSON.stringify(examData),
    }),

    // Teacher - Exams
    createExam: (examData) => request('/exams', {
        method: 'POST',
        body: JSON.stringify(examData),
    }),
    getExamsByTeacher: () => request('/exams/my-exams'),
    updateExamQuestions: (examId, questions) => request(`/exams/${examId}/questions`, {
        method: 'PUT',
        body: JSON.stringify({ questions }),
    }),
    deleteExam: (examId) => request(`/exams/${examId}`, {
        method: 'DELETE',
    }),
    getSubmissionsForTeacher: () => request('/exams/submissions'),
    gradeSubmission: (submissionId, gradeData) => request(`/exams/submissions/${submissionId}/grade`, {
        method: 'PUT',
        body: JSON.stringify(gradeData),
    }),
    
    // Student - Exams
    getAvailableExams: () => request('/exams/available'),
    getAllExams: () => request('/exams'),
    submitExam: (examId, answers, timeSpent) => request(`/exams/${examId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers, timeSpent }),
    }),
    getSubmissionsForStudent: () => request('/exams/my-results'),
};

export default apiService;