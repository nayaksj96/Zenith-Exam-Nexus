import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { useAuth } from '../../hooks/useAuth';

const StudentHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const submissions = await apiService.getSubmissionsForStudent();
        const availableExams = await apiService.getAvailableExams();
        const gradedSubmissions = submissions.filter(sub => sub.score !== null || !!sub.grade);

        const totalMarks = gradedSubmissions.reduce((sum, sub) => sum + (sub.totalMarks || 0), 0);
        const totalScore = gradedSubmissions.reduce((sum, sub) => sum + (sub.score || 0), 0);
        const avgPercentage = gradedSubmissions.length > 0 
          ? (gradedSubmissions.reduce((sum, sub) => sum + (sub.percentage || 0), 0) / gradedSubmissions.length).toFixed(2)
          : 0;

        const grades = gradedSubmissions.reduce((acc, sub) => {
          if (sub.grade) {
            acc[sub.grade] = (acc[sub.grade] || 0) + 1;
          }
          return acc;
        }, {});

        // Get best grade (find highest grade from submissions)
        const gradeOrder = ['A+', 'A', 'B', 'C', 'D', 'F'];
        let bestGrade = 'N/A';
        for (const grade of gradeOrder) {
          if (grades[grade]) {
            bestGrade = grade;
            break;
          }
        }

        setStats({
          completedExams: submissions.length,
          availableExams: availableExams.length,
          totalScore,
          totalMarks,
          avgPercentage,
          grades,
          bestGrade,
        });
      } catch (error) {
        console.error('Failed to fetch student stats:', error);
      }
      setIsLoading(false);
    };
    loadStats();
  }, []);

  if (isLoading) {
    return <div className="text-center p-10 text-xl font-semibold">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-light-text">Welcome, {user?.name}!</h1>
        <p className="text-medium-text mt-2">Take exams and track your progress</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-success hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Exams Completed</div>
          <div className="text-3xl font-bold text-success">{stats?.completedExams || 0}</div>
          <div className="text-xs text-medium-text mt-2">Submitted exams</div>
        </Card>

        <Card className="border-l-4 border-accent-cyan hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Available Exams</div>
          <div className="text-3xl font-bold text-accent-cyan">{stats?.availableExams || 0}</div>
          <div className="text-xs text-medium-text mt-2">Ready to take</div>
        </Card>

        <Card className="border-l-4 border-accent-pink hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Overall Score</div>
          <div className="text-3xl font-bold text-accent-pink">{stats?.avgPercentage || 0}%</div>
          <div className="text-xs text-medium-text mt-2">Average across all exams</div>
        </Card>

        <Card className="border-l-4 border-brand-primary hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Best Grade</div>
          <div className="text-3xl font-bold text-brand-primary">{stats?.bestGrade || 'N/A'}</div>
          <div className="text-xs text-medium-text mt-2">Highest achievement</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-bold text-light-text mb-4">Your Performance</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Total Points</span>
              <span className="font-bold text-success">{stats?.totalScore || 0} / {stats?.totalMarks || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Grade A+ / A</span>
              <span className="font-bold text-accent-cyan">{(stats?.grades?.['A+'] || 0) + (stats?.grades?.A || 0)}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Grade B</span>
              <span className="font-bold text-success">{stats?.grades?.B || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-text">Grade C & Below</span>
              <span className="font-bold text-warning">{(stats?.grades?.C || 0) + (stats?.grades?.D || 0) + (stats?.grades?.F || 0)}</span>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold text-light-text mb-4">What's Next?</h2>
          <div className="space-y-2 text-medium-text">
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Browse Available Exams (Available Exams tab)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Take a New Exam (Select from available list)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Check Your Results (My Results tab)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ View Feedback (My Results → Exam Details)
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentHome;
