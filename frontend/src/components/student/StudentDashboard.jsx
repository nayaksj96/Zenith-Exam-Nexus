import React, { useState } from 'react';
import { DashboardLayout } from '../DashboardLayout';
import { AvailableExams } from './AvailableExams';
import { MyResults } from './MyResults';
import { ExamTaker } from './ExamTaker';
import StudentHome from './StudentHome';

const ExamsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>;
const ResultsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 16l4-4" /></svg>;

const StudentDashboard = () => {
  const [activeView, setActiveView] = useState('home');
  const [takingExam, setTakingExam] = useState(null);

  const navItems = [
    { name: 'Home', icon: <HomeIcon />, view: 'home' },
    { name: 'Available Exams', icon: <ExamsIcon />, view: 'exams' },
    { name: 'My Results', icon: <ResultsIcon />, view: 'results' },
  ];

  const handleStartExam = (exam) => {
    if (window.confirm(`Are you sure you want to start the exam: "${exam.title}"?\n\nYou will have ${exam.durationMinutes} minutes to complete it.`)) {
      setTakingExam(exam);
    }
  };
  
  const handleFinishExam = () => {
      setTakingExam(null);
      setActiveView('results'); 
  };

  const renderContent = () => {
    if (takingExam) {
        return <ExamTaker exam={takingExam} onFinish={handleFinishExam} />;
    }
    
    switch (activeView) {
      case 'home':
        return <StudentHome />;
      case 'exams':
        return <AvailableExams onStartExam={handleStartExam} />;
      case 'results':
        return <MyResults />;
      default:
        return <StudentHome />;
    }
  };

  return (
    <DashboardLayout navItems={navItems} activeView={activeView} setActiveView={setActiveView}>
      {renderContent()}
    </DashboardLayout>
  );
};

export default StudentDashboard;