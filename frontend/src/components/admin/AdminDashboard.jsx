import React, { useState } from 'react';
import { DashboardLayout } from '../DashboardLayout';
import { UserManagement } from './UserManagement';
import { AdminExamManagement } from './AdminExamManagement';
import AdminHome from './AdminHome';

const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A10.004 10.004 0 0021 10.5M15 21a6 6 0 00-9-5.197" /></svg>;
const ExamsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 16l4-4" /></svg>;

const AdminDashboard = () => {
  const [activeView, setActiveView] = useState('home');

  const navItems = [
    { name: 'Home', icon: <HomeIcon />, view: 'home' },
    { name: 'User Management', icon: <UsersIcon />, view: 'users' },
    { name: 'Exam Management', icon: <ExamsIcon />, view: 'exams' },
  ];
  
  const renderContent = () => {
    switch (activeView) {
      case 'home':
        return <AdminHome />;
      case 'users':
        return <UserManagement />;
      case 'exams':
        return <AdminExamManagement />;
      default:
        return <AdminHome />;
    }
  };

  return (
    <DashboardLayout navItems={navItems} activeView={activeView} setActiveView={setActiveView}>
      {renderContent()}
    </DashboardLayout>
  );
};

export default AdminDashboard;