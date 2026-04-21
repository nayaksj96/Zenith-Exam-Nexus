import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { formatDate } from '../../utils/helpers';
import { QuestionEditorModal } from '../teacher/QuestionEditorModal';
import { GradeModal } from '../teacher/GradeModal';

export const AdminExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  const [isCreatingExam, setIsCreatingExam] = useState(false);
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamSubject, setNewExamSubject] = useState('');
  const [newExamDuration, setNewExamDuration] = useState(60);
  const [newExamStart, setNewExamStart] = useState('');
  const [newExamEnd, setNewExamEnd] = useState('');
  const [newExamDescription, setNewExamDescription] = useState('');
  const [isCreatingSubject, setIsCreatingSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');
  const [newSubjectDescription, setNewSubjectDescription] = useState('');
  const [editingExam, setEditingExam] = useState(null);
  const [gradingSubmission, setGradingSubmission] = useState(null);

  const fetchAllExams = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiService.getAdminExams();
      setExams(response.data || []);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
      setError(error.message);
    }
    setIsLoading(false);
  };

  const fetchSubjects = async () => {
    try {
      const response = await apiService.getSubjects();
      setSubjects(response.data || []);
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
    }
  };

  const fetchExamSubmissions = async (examId) => {
    try {
      const response = await apiService.getExamSubmissions(examId);
      setSubmissions(response.data || []);
    } catch (error) {
      console.error('Failed to fetch submissions:', error);
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchAllExams();
    fetchSubjects();
  }, []);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!newExamSubject) {
      return alert('Please select a subject first.');
    }
    try {
      await apiService.createExam({
        title: newExamTitle,
        subject: newExamSubject,
        durationMinutes: newExamDuration,
        startTime: newExamStart || undefined,
        endTime: newExamEnd || undefined,
        description: newExamDescription,
      });
      setIsCreatingExam(false);
      setNewExamTitle('');
      setNewExamSubject('');
      setNewExamDuration(60);
      setNewExamStart('');
      setNewExamEnd('');
      setNewExamDescription('');
      fetchAllExams();
    } catch (error) {
      alert(`Failed to create exam: ${error.message}`);
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await apiService.createSubject({
        name: newSubjectName,
        code: newSubjectCode,
        description: newSubjectDescription,
      });
      setIsCreatingSubject(false);
      setNewSubjectName('');
      setNewSubjectCode('');
      setNewSubjectDescription('');
      fetchSubjects();
    } catch (error) {
      alert(`Failed to create subject: ${error.message}`);
    }
  };

  const handleViewSubmissions = async (exam) => {
    setSelectedExam(exam);
    await fetchExamSubmissions(exam._id);
    setViewMode('submissions');
  };

  const handleDeleteExam = async (examId) => {
    if (window.confirm('Are you sure you want to delete this exam? All submissions will be deleted.')) {
      try {
        await apiService.deleteExam(examId);
        setExams(exams.filter(e => e._id !== examId));
        alert('Exam deleted successfully');
      } catch (error) {
        alert(`Failed to delete exam: ${error.message}`);
      }
    }
  };

  const handlePublishExam = async (examId, shouldPublish) => {
    try {
      await apiService.updateExam(examId, { isPublished: shouldPublish });
      setExams(exams.map(e => (e._id === examId ? { ...e, isPublished: shouldPublish } : e)));
    } catch (error) {
      alert(`Failed to update exam: ${error.message}`);
    }
  };

  const handleOpenGradeModal = (submission) => {
    const fullExam = submission.exam || selectedExam;
    if (!fullExam) {
      alert('Exam details are missing for this submission.');
      return;
    }

    setGradingSubmission({
      submission: { ...submission, answers: submission.answers || {} },
      exam: fullExam,
    });
  };

  const handleGradeSaved = async () => {
    setGradingSubmission(null);
    if (selectedExam?._id) {
      await fetchExamSubmissions(selectedExam._id);
    }
  };

  const handleEditQuestions = (exam) => {
    setEditingExam({ ...exam, id: exam._id });
  };

  if (isLoading && exams.length === 0) {
    return <div className="text-center p-10 text-xl font-semibold">Loading Exams...</div>;
  }

  if (viewMode === 'submissions' && selectedExam) {
    return (
      <div>
        {gradingSubmission && (
          <GradeModal
            submission={gradingSubmission.submission}
            exam={gradingSubmission.exam}
            onClose={() => setGradingSubmission(null)}
            onSave={handleGradeSaved}
          />
        )}

        <div className="flex items-center gap-4 mb-6">
          <Button onClick={() => setViewMode('list')} variant="secondary">← Back to Exams</Button>
          <h1 className="text-3xl font-bold text-light-text">{selectedExam.title} - Submissions</h1>
        </div>

        <Card>
          {submissions.length === 0 ? (
            <p className="text-center p-10 text-medium-text">No submissions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-secondary/30">
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Submitted At</th>
                    <th className="p-4">Score</th>
                    <th className="p-4">Grade</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map(submission => (
                    <tr key={submission._id} className="border-b border-brand-secondary/20 hover:bg-dark-surface">
                      <td className="p-4 font-semibold">{submission.student?.name || 'Unknown'}</td>
                      <td className="p-4 text-medium-text">{submission.student?.email || 'N/A'}</td>
                      <td className="p-4 text-medium-text">{formatDate(submission.submittedAt)}</td>
                      <td className="p-4">{submission.score || 0} / {submission.totalMarks || 0}</td>
                      <td className="p-4 font-semibold text-accent-cyan">{submission.grade || 'N/A'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${submission.score !== null ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                          {submission.score !== null ? 'Graded' : 'Pending'}
                        </span>
                      </td>
                      <td className="p-4">
                        <Button
                          onClick={() => handleOpenGradeModal(submission)}
                          variant="primary"
                          className="py-1 px-3 text-xs"
                        >
                          {submission.score !== null ? 'Review' : 'Grade'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div>
      {editingExam && (
        <QuestionEditorModal
          exam={editingExam}
          onClose={() => setEditingExam(null)}
          onSave={() => {
            setEditingExam(null);
            fetchAllExams();
          }}
        />
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-light-text">Exam Management</h1>
          <p className="text-medium-text mt-2">Create exams, add questions, and publish results for students.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => setIsCreatingExam(!isCreatingExam)}>
            {isCreatingExam ? 'Cancel Exam' : '+ Create Exam'}
          </Button>
          <Button variant="secondary" onClick={() => setIsCreatingSubject(!isCreatingSubject)}>
            {isCreatingSubject ? 'Cancel Subject' : '+ Create Subject'}
          </Button>
        </div>
      </div>

      {error && <div className="bg-danger/20 text-danger p-4 rounded-lg mb-4">{error}</div>}

      {isCreatingExam && (
        <Card className="mb-6 animate-fade-in-up">
          <h2 className="text-2xl font-bold mb-4">Create New Exam</h2>
          <form onSubmit={handleCreateExam} className="space-y-4">
            <Input label="Exam Title" value={newExamTitle} onChange={e => setNewExamTitle(e.target.value)} required />
            <div>
              <label className="block text-sm font-medium text-medium-text mb-2">Subject</label>
              <select
                className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
                value={newExamSubject}
                onChange={e => setNewExamSubject(e.target.value)}
                required
              >
                <option value="">Select a subject</option>
                {subjects.map(subject => (
                  <option key={subject._id} value={subject._id}>{subject.name}</option>
                ))}
              </select>
            </div>
            <Input label="Duration (Minutes)" type="number" value={newExamDuration} onChange={e => setNewExamDuration(parseInt(e.target.value, 10) || 0)} required />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-medium-text mb-2">Start Time</label>
                <input
                  type="datetime-local"
                  value={newExamStart}
                  onChange={e => setNewExamStart(e.target.value)}
                  className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-medium-text mb-2">End Time</label>
                <input
                  type="datetime-local"
                  value={newExamEnd}
                  onChange={e => setNewExamEnd(e.target.value)}
                  className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-medium-text mb-2">Description</label>
              <textarea
                value={newExamDescription}
                onChange={e => setNewExamDescription(e.target.value)}
                rows={4}
                className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
              />
            </div>
            <Button type="submit" variant="primary">Save Exam</Button>
          </form>
        </Card>
      )}

      {isCreatingSubject && (
        <Card className="mb-6 animate-fade-in-up">
          <h2 className="text-2xl font-bold mb-4">Create New Subject</h2>
          <form onSubmit={handleCreateSubject} className="space-y-4">
            <Input label="Subject Name" value={newSubjectName} onChange={e => setNewSubjectName(e.target.value)} required />
            <Input label="Subject Code" value={newSubjectCode} onChange={e => setNewSubjectCode(e.target.value)} />
            <div>
              <label className="block text-sm font-medium text-medium-text mb-2">Description</label>
              <textarea
                value={newSubjectDescription}
                onChange={e => setNewSubjectDescription(e.target.value)}
                rows={3}
                className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
              />
            </div>
            <Button type="submit" variant="primary">Create Subject</Button>
          </form>
        </Card>
      )}

      <Card className="overflow-x-auto mb-6">
        <h2 className="text-xl font-bold p-4 border-b border-brand-secondary/30">Available Subjects</h2>
        {subjects.length === 0 ? (
          <p className="text-center p-10 text-medium-text">No subjects yet. Create one above.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-brand-secondary/30">
                  <th className="p-4">Name</th>
                  <th className="p-4">Code</th>
                  <th className="p-4">Created By</th>
                  <th className="p-4">Created At</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(subject => (
                  <tr key={subject._id} className="border-b border-brand-secondary/20 hover:bg-dark-surface">
                    <td className="p-4 font-semibold">{subject.name}</td>
                    <td className="p-4 text-medium-text">{subject.code || 'N/A'}</td>
                    <td className="p-4 text-medium-text">{subject.createdBy?.name || 'Unknown'}</td>
                    <td className="p-4 text-medium-text">{new Date(subject.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="overflow-x-auto">
        {exams.length === 0 ? (
          <p className="text-center p-10 text-medium-text">No exams found</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-brand-secondary/30">
                <th className="p-4">Title</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Created By</th>
                <th className="p-4">Duration (min)</th>
                <th className="p-4">Questions</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map(exam => (
                <tr key={exam._id} className="border-b border-brand-secondary/20 hover:bg-dark-surface">
                  <td className="p-4 font-semibold">{exam.title}</td>
                  <td className="p-4 text-medium-text">{exam.subject?.name || 'N/A'}</td>
                  <td className="p-4 text-medium-text">{exam.createdBy?.name || 'Unknown'}</td>
                  <td className="p-4">{exam.durationMinutes}</td>
                  <td className="p-4">{exam.questions?.length || 0}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${exam.isPublished ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                      {exam.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 flex-wrap">
                      <Button onClick={() => handleViewSubmissions(exam)} variant="secondary" className="py-1 px-3 text-xs">Submissions</Button>
                      <Button onClick={() => handleEditQuestions(exam)} variant="secondary" className="py-1 px-3 text-xs">Questions</Button>
                      <Button onClick={() => handlePublishExam(exam._id, !exam.isPublished)} variant="primary" className="py-1 px-3 text-xs">{exam.isPublished ? 'Unpublish' : 'Publish'}</Button>
                      <Button onClick={() => handleDeleteExam(exam._id)} variant="danger" className="py-1 px-3 text-xs">Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};
