import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { QuestionEditorModal } from './QuestionEditorModal';

export const ExamEditor = ({ exams, refreshExams, isLoading }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamSubject, setNewExamSubject] = useState('');
  const [newExamDuration, setNewExamDuration] = useState(60);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const response = await apiService.getSubjects();
        setSubjects(response.data || []);
      } catch (error) {
        console.error('Failed to load subjects:', error);
      }
    };
    loadSubjects();
  }, []);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
        const newExamData = {
            title: newExamTitle,
            subject: newExamSubject,
            durationMinutes: newExamDuration,
        };
        await apiService.createExam(newExamData);
        setIsCreating(false);
        setNewExamTitle('');
        setNewExamSubject('');
        setNewExamDuration(60);
        refreshExams(); // Signal to parent to refresh
    } catch (error) {
        console.error("Failed to create exam:", error);
        alert(`Error creating exam: ${error.message}`);
    }
  }

  const handleDeleteExam = async (examId) => {
    if (window.confirm('Are you sure you want to delete this exam? All associated student submissions will also be deleted permanently.')) {
        try {
            await apiService.deleteExam(examId);
            refreshExams(); // Signal to parent to refresh
        } catch (error) {
            console.error("Failed to delete exam:", error);
            alert(`Could not delete exam: ${error.message}`);
        }
    }
  }

  const handleSaveChanges = () => {
    setEditingExam(null);
    refreshExams(); // Signal to parent to refresh
  }

  if (isLoading) return <p className="text-center p-10">Loading exams...</p>;

  return (
    <div>
        {editingExam && (
            <QuestionEditorModal
                exam={editingExam}
                onClose={() => setEditingExam(null)}
                onSave={handleSaveChanges}
            />
        )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-light-text">Manage Exams</h1>
        <Button onClick={() => setIsCreating(!isCreating)} variant="primary">
          {isCreating ? 'Cancel' : '+ Create New Exam'}
        </Button>
      </div>

      {isCreating && (
        <Card className="mb-6 animate-fade-in-up">
          <h2 className="text-2xl font-bold mb-4">New Exam Details</h2>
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
            <Input label="Duration (Minutes)" type="number" value={newExamDuration} onChange={e => setNewExamDuration(parseInt(e.target.value) || 0)} required />
            <Button type="submit" variant="primary">Save Exam</Button>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.length > 0 ? exams.map(exam => (
          <Card key={exam._id} className="hover:border-accent-cyan/50 transition-all duration-300 transform hover:-translate-y-1">
            <h3 className="text-xl font-bold text-accent-cyan">{exam.title}</h3>
            <p className="text-medium-text mb-2">{exam.subject?.name || exam.subject || 'N/A'}</p>
            <p className="text-sm text-medium-text">{exam.questions.length} questions</p>
            <p className="text-sm text-medium-text">{exam.durationMinutes} minutes</p>
            <div className="mt-4 flex gap-2">
                <Button onClick={() => setEditingExam(exam)} variant="secondary" className="py-1 px-3 text-sm">Manage Questions</Button>
                <Button onClick={() => handleDeleteExam(exam._id)} variant="danger" className="py-1 px-3 text-sm">Delete</Button>
            </div>
          </Card>
        )) : (
            !isCreating && <p className="text-medium-text col-span-full text-center">No exams created yet. Click 'Create New Exam' to get started.</p>
        )}
      </div>
    </div>
  );
};