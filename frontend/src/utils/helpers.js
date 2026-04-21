// Utility functions for grading and data formatting

/**
 * Calculate grade based on percentage
 * @param {number} percentage - Score percentage (0-100)
 * @returns {string} - Letter grade
 */
export const calculateGrade = (percentage) => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
};

/**
 * Get grade color for styling
 * @param {string} grade - Letter grade
 * @returns {string} - CSS color class
 */
export const getGradeColor = (grade) => {
  const colorMap = {
    'A+': 'text-green-500',
    'A': 'text-green-400',
    'B': 'text-blue-400',
    'C': 'text-yellow-400',
    'D': 'text-orange-400',
    'F': 'text-red-500',
  };
  return colorMap[grade] || 'text-gray-400';
};

/**
 * Get percentage range for grade
 * @param {string} grade - Letter grade
 * @returns {string} - Range string
 */
export const getGradeRange = (grade) => {
  const rangeMap = {
    'A+': '90-100%',
    'A': '80-89%',
    'B': '70-79%',
    'C': '60-69%',
    'D': '50-59%',
    'F': 'Below 50%',
  };
  return rangeMap[grade] || 'N/A';
};

/**
 * Format time in seconds to readable format
 * @param {number} seconds - Time in seconds
 * @returns {string} - Formatted time (HH:MM:SS or MM:SS)
 */
export const formatTimeSpent = (seconds) => {
  if (!seconds) return '0 minutes';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};

/**
 * Format date for display
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date
 */
export const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Check if exam is active (within time window)
 * @param {string} startTime - Exam start time
 * @param {string} endTime - Exam end time
 * @returns {object} - { isActive: boolean, status: string }
 */
export const checkExamStatus = (startTime, endTime) => {
  const toMinuteValue = (value) => {
    const date = new Date(value);
    date.setSeconds(0, 0);
    return date.getTime();
  };

  const now = toMinuteValue(new Date());
  const start = toMinuteValue(startTime);
  const end = toMinuteValue(endTime);

  if (now < start) {
    return { isActive: false, status: 'not_started', message: 'Exam has not started yet' };
  }
  if (now > end) {
    return { isActive: false, status: 'ended', message: 'Exam has ended' };
  }
  return { isActive: true, status: 'active', message: 'Exam is active' };
};

/**
 * Calculate submission status colors and badges
 * @param {string} status - Submission status
 * @returns {object} - { color, icon, label }
 */
export const getSubmissionStatusInfo = (status) => {
  const statusMap = {
    pending: { color: 'bg-yellow-100', textColor: 'text-yellow-700', label: 'Pending' },
    evaluated: { color: 'bg-blue-100', textColor: 'text-blue-700', label: 'Evaluated' },
    published: { color: 'bg-green-100', textColor: 'text-green-700', label: 'Published' },
  };
  return statusMap[status] || { color: 'bg-gray-100', textColor: 'text-gray-700', label: 'Unknown' };
};

/**
 * Validate exam form data
 * @param {object} exam - Exam data to validate
 * @returns {object} - { isValid: boolean, errors: array }
 */
export const validateExamData = (exam) => {
  const errors = [];

  if (!exam.title || exam.title.trim() === '') {
    errors.push('Exam title is required');
  }
  if (!exam.durationMinutes || exam.durationMinutes < 1) {
    errors.push('Duration must be at least 1 minute');
  }
  if (exam.startTime && exam.endTime) {
    const start = new Date(exam.startTime);
    const end = new Date(exam.endTime);
    if (start >= end) {
      errors.push('Start time must be before end time');
    }
  }
  if (!exam.questions || exam.questions.length === 0) {
    errors.push('Add at least one question');
  }

  // Validate each question
  exam.questions?.forEach((q, idx) => {
    if (!q.text || q.text.trim() === '') {
      errors.push(`Question ${idx + 1}: Text is required`);
    }
    if (!q.options || q.options.length < 2) {
      errors.push(`Question ${idx + 1}: At least 2 options required`);
    }
    if (!q.correctAnswer) {
      errors.push(`Question ${idx + 1}: Select correct answer`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate login form data
 * @param {object} credentials - Login credentials
 * @returns {object} - { isValid: boolean, errors: array }
 */
export const validateLoginForm = (credentials) => {
  const errors = [];

  if (!credentials.email || credentials.email.trim() === '') {
    errors.push('Email is required');
  } else if (!validateEmail(credentials.email)) {
    errors.push('Invalid email format');
  }

  if (!credentials.password || credentials.password.trim() === '') {
    errors.push('Password is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Scroll to element
 * @param {string} elementId - Element ID
 */
export const scrollToElement = (elementId) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

/**
 * Get initials from name
 * @param {string} name - Full name
 * @returns {string} - Initials
 */
export const getInitials = (name) => {
  if (!name) return 'NA';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Copy to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>}
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
};

/**
 * Debounce function
 * @param {function} func - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {function}
 */
export const debounce = (func, delay = 300) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Group data by property
 * @param {array} data - Data to group
 * @param {string} key - Property to group by
 * @returns {object}
 */
export const groupBy = (data, key) => {
  return data.reduce((acc, item) => {
    const groupKey = item[key];
    if (!acc[groupKey]) {
      acc[groupKey] = [];
    }
    acc[groupKey].push(item);
    return acc;
  }, {});
};
