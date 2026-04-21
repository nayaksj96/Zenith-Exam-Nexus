import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../utils/constants';

const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;

export const DashboardLayout = ({ children, navItems, activeView, setActiveView }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    // This can happen briefly on logout before App component reroutes.
    return null;
  }

  const roleColors = {
    [UserRole.ADMIN]: 'from-red-500 to-danger',
    [UserRole.TEACHER]: 'from-blue-500 to-accent-cyan',
    [UserRole.STUDENT]: 'from-green-500 to-success',
  };

  return (
    <div className="min-h-screen flex bg-dark-bg">
      {/* Sidebar */}
      <aside className={`fixed z-30 inset-y-0 left-0 bg-dark-surface w-64 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex md:flex-col`}>
        <div className="flex items-center justify-center h-20 border-b border-brand-secondary/20">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-pink">Zenith</h1>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.name}
              onClick={() => {
                  setActiveView(item.view);
                  setSidebarOpen(false); // Close sidebar on navigation on mobile
              }}
              className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors duration-200 ${activeView === item.view ? 'bg-brand-primary text-white' : 'text-medium-text hover:bg-dark-card hover:text-white'}`}
            >
              {item.icon}
              <span className="ml-4">{item.name}</span>
            </button>
          ))}
        </nav>
        <div className="px-2 py-4 border-t border-brand-secondary/20">
          <button onClick={logout} className="flex items-center w-full px-4 py-3 rounded-lg text-medium-text hover:bg-dark-card hover:text-white">
            <LogoutIcon />
            <span className="ml-4">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between md:justify-end h-20 px-6 bg-dark-surface border-b border-brand-secondary/20 flex-shrink-0">
           <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden text-light-text">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
          <div className="flex items-center space-x-4">
            <span className={`px-3 py-1 text-sm font-bold text-white rounded-full bg-gradient-to-r ${roleColors[user.role]}`}>
              {user.role.toUpperCase()}
            </span>
            <span className="text-light-text font-semibold">{user.name}</span>
            <button onClick={logout} className="text-medium-text hover:text-danger transition-colors duration-200" title="Logout">
                <LogoutIcon />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-6 lg:p-10 bg-gradient-to-br from-dark-bg via-dark-surface/50 to-brand-secondary/20 overflow-y-auto">
            <div className="animate-fade-in-up">
             {children}
            </div>
        </main>
      </div>
    </div>
  );
};