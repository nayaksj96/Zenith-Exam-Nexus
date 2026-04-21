import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { useAuth } from '../../hooks/useAuth';

const AdminHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiService.getDashboardStats();
        setStats(response);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      }
      setIsLoading(false);
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return <div className="text-center p-10 text-xl font-semibold">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-light-text">Welcome, {user?.name}!</h1>
        <p className="text-medium-text mt-2">System Overview and Management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-success hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Total Users</div>
          <div className="text-3xl font-bold text-success">{stats?.totalUsers || 0}</div>
          <div className="text-xs text-medium-text mt-2">Registered in system</div>
        </Card>

        <Card className="border-l-4 border-accent-cyan hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Total Exams</div>
          <div className="text-3xl font-bold text-accent-cyan">{stats?.totalExams || 0}</div>
          <div className="text-xs text-medium-text mt-2">Created in system</div>
        </Card>

        <Card className="border-l-4 border-accent-pink hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Total Submissions</div>
          <div className="text-3xl font-bold text-accent-pink">{stats?.totalSubmissions || 0}</div>
          <div className="text-xs text-medium-text mt-2">Student responses</div>
        </Card>

        <Card className="border-l-4 border-brand-primary hover:shadow-lg transition-shadow">
          <div className="text-sm text-medium-text mb-2">Teachers</div>
          <div className="text-3xl font-bold text-brand-primary">{stats?.teacherCount || 0}</div>
          <div className="text-xs text-medium-text mt-2">Active educators</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-bold text-light-text mb-4">System Statistics</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Students</span>
              <span className="font-bold text-accent-cyan">{stats?.studentCount || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Published Exams</span>
              <span className="font-bold text-success">{stats?.publishedExams || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-brand-secondary/20">
              <span className="text-medium-text">Draft Exams</span>
              <span className="font-bold text-warning">{stats?.draftExams || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-text">Average Score</span>
              <span className="font-bold text-brand-primary">{stats?.averageScore?.toFixed(2) || '0.00'}%</span>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold text-light-text mb-4">Quick Actions</h2>
          <div className="space-y-2 text-medium-text">
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Manage Users (User Management tab)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Manage Exams (Exam Management tab)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ View Submissions (Exam Management → Exam → Submissions)
            </div>
            <div className="p-3 bg-dark-bg rounded-lg hover:bg-dark-surface cursor-pointer transition-colors">
              ➜ Grade Student Responses (Exam Management → Submissions)
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminHome;
