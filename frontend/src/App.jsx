import React, { useState } from 'react';
import { useAuth, AuthProvider } from './hooks/useAuth';
import { LandingPage } from './components/LandingPage';
import { AuthForm } from './components/AuthForm';
import { UserRole } from './utils/constants';
import AdminDashboard from './components/admin/AdminDashboard';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentDashboard from './components/student/StudentDashboard';

const AppContent = () => {
  const { isAuthenticated, user } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };
  
  const handleSwitchAuthMode = () => {
    setCurrentPage(currentPage === 'login' ? 'signup' : 'login');
  };

  if (isAuthenticated && user) {
    switch (user.role) {
      case UserRole.ADMIN:
        return <AdminDashboard />;
      case UserRole.TEACHER:
        return <TeacherDashboard />;
      case UserRole.STUDENT:
        return <StudentDashboard />;
      default:
        // Fallback to landing if role is unknown
        return <LandingPage onNavigate={handleNavigate} />;
    }
  }

  switch (currentPage) {
    case 'login':
      return <AuthForm mode="login" onSwitchMode={handleSwitchAuthMode} onBack={() => handleNavigate('landing')} />;
    case 'signup':
      return <AuthForm mode="signup" onSwitchMode={handleSwitchAuthMode} onBack={() => handleNavigate('landing')} />;
    case 'landing':
    default:
      return <LandingPage onNavigate={handleNavigate} />;
  }
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;