import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../DashboardLayout';
import { ExamEditor } from './ExamEditor';
import { GradeSubmissions } from './GradeSubmissions';
import TeacherHome from './TeacherHome';
import apiService from '../../services/apiService';

const ExamsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
const GradeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 16l4-4" /></svg>;

const TeacherDashboard = () => {
  const [activeView, setActiveView] = useState('home');
  const [exams, setExams] = useState([]);
  const [isLoadingExams, setIsLoadingExams] = useState(true);

  const navItems = [
    { name: 'Home', icon: <HomeIcon />, view: 'home' },
    { name: 'Manage Exams', icon: <ExamsIcon />, view: 'exams' },
    { name: 'Grade Submissions', icon: <GradeIcon />, view: 'grading' },
  ];
  
  const fetchExams = async () => {
    setIsLoadingExams(true);
    try {
      const allExams = await apiService.getAllExams();
      // Include full exam objects with questions for editing
      const teacherExams = await apiService.getExamsByTeacher();
      const formattedExams = teacherExams.map(exam => ({...exam, questions: exam.questions || []}));
      setExams(formattedExams);
    } catch (error) {
      console.error("Failed to fetch exams in dashboard:", error);
    }
    setIsLoadingExams(false);
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const renderContent = () => {
    if (isLoadingExams && activeView !== 'home') {
        return <div className="text-center p-10 text-xl font-semibold">Loading...</div>;
    }

    switch (activeView) {
      case 'home':
        return <TeacherHome />;
      case 'exams':
        return <ExamEditor exams={exams} refreshExams={fetchExams} isLoading={isLoadingExams} />;
      case 'grading':
        return <GradeSubmissions exams={exams} />;
      default:
        return <TeacherHome />;
    }
  };

  return (
    <DashboardLayout navItems={navItems} activeView={activeView} setActiveView={setActiveView}>
      {renderContent()}
    </DashboardLayout>
  );
};

export default TeacherDashboard;
