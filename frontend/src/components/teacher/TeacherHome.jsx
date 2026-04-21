import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { useAuth } from '../../hooks/useAuth';

const TeacherHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const allExams = await apiService.getExamsByTeacher();
        const submissions = await apiService.getSubmissionsForTeacher();
        
        // Filter exams created by this teacher only
        const myExams = allExams.filter(exam => exam.createdBy?._id === user._id || exam.createdBy?.id === user._id);
        const totalQuestions = myExams.reduce((sum, exam) => sum + (exam.questions?.length || 0), 0);
        
        // Count graded vs ungraded submissions
        const gradedSubmissions = submissions.filter(sub => sub.graded || sub.grade !== null);
        const pendingSubmissions = submissions.filter(sub => !sub.graded && sub.grade === null);
        
        // Calculate average score from submissions
        const avgScore = submissions.length > 0 
          ? (submissions.reduce((sum, sub) => sum + (sub.percentage || 0), 0) / submissions.length).toFixed(2)
          : 0;

        setStats({
          examCount: myExams.length,
          totalQuestions,
          submissionCount: submissions.length,
          publishedCount: myExams.filter(e => e.isPublished).length,
          gradedCount: gradedSubmissions.length,
          pendingCount: pendingSubmissions.length,
          avgScore,
        });
      } catch (error) {
        console.error('Failed to fetch teacher stats:', error);
      }
      setIsLoading(false);
    };
    loadStats();
  }, [user._id]);

  if (isLoading) {
    return <div className="text-center p-10 text-xl font-semibold">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-light-text">Welcome, {user?.name}!</h1>
        <p className="text-medium-text mt-2">Manage your exams and grade student submissions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-accent-cyan hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">My Exams</div>
          <div className="text-3xl font-bold text-accent-cyan">{stats?.examCount || 0}</div>
          <div className="text-xs text-medium-text mt-2">Created exams</div>
        </Card>

        <Card className="border-l-4 border-success hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Total Questions</div>
          <div className="text-3xl font-bold text-success">{stats?.totalQuestions || 0}</div>
          <div className="text-xs text-medium-text mt-2">Across all exams</div>
        </Card>

        <Card className="border-l-4 border-accent-pink hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Submissions</div>
          <div className="text-3xl font-bold text-accent-pink">{stats?.submissionCount || 0}</div>
          <div className="text-xs text-medium-text mt-2">Student responses</div>
        </Card>

        <Card className="border-l-4 border-brand-primary hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Avg Student Score</div>
          <div className="text-3xl font-bold text-brand-primary">{stats?.avgScore || 0}%</div>
          <div className="text-xs text-medium-text mt-2">Class average</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-bold text-light-text mb-4">Teaching Overview</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Published Exams</span>
              <span className="font-bold text-success">{stats?.publishedCount || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Draft Exams</span>
              <span className="font-bold text-warning">{(stats?.examCount || 0) - (stats?.publishedCount || 0)}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Students Graded</span>
              <span className="font-bold text-accent-cyan">{stats?.gradedCount || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-text">Pending Submissions</span>
              <span className="font-bold text-accent-pink">{stats?.pendingCount || 0}</span>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold text-light-text mb-4">Quick Actions</h2>
          <div className="space-y-2 text-medium-text">
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Create New Exam (Manage Exams tab)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Add Questions (Manage Exams → Exam → Manage Questions)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Grade Submissions (Grade Submissions tab)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Publish Results (Grade Submissions → Publish)
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeacherHome;
