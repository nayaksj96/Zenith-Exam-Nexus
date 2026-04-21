import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

export const AuthForm = ({ mode, onSwitchMode, onBack }) => {
  const { login, signup, isLoading, error } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'login') {
        const credentials = isAdminLogin 
          ? { email: adminEmail, password: adminPassword }
          : { email, password };
        await login(credentials);
      } else {
        await signup({ name, email, password, role });
        setName('');
        setEmail('');
        setPassword('');
        setRole('student');
        onSwitchMode();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-bg via-dark-surface to-brand-secondary/30 p-4">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
      <Card className="w-full max-w-md animate-fade-in-up">
        <button onClick={onBack} className="mb-4 text-medium-text hover:text-accent-cyan transition-colors flex items-center gap-1">
          &larr; Back
        </button>
        
        {mode === 'login' && (
          <div className="mb-6 flex gap-2">
            <button
              type="button"
              onClick={() => setIsAdminLogin(false)}
              className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                !isAdminLogin 
                  ? 'bg-accent-cyan text-dark-bg' 
                  : 'bg-dark-surface text-medium-text hover:bg-dark-bg'
              }`}
            >
              Student/Teacher
            </button>
            <button
              type="button"
              onClick={() => setIsAdminLogin(true)}
              className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                isAdminLogin 
                  ? 'bg-accent-cyan text-dark-bg' 
                  : 'bg-dark-surface text-medium-text hover:bg-dark-bg'
              }`}
            >
              Admin
            </button>
          </div>
        )}

        <h2 className="text-3xl font-bold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-pink">
          {mode === 'login' 
            ? isAdminLogin ? 'Admin Login' : 'Welcome Back' 
            : 'Create Account'}
        </h2>
        <p className="text-center text-medium-text mb-6">
          {mode === 'login' 
            ? 'Sign in to continue' 
            : `Join as ${role === 'student' ? 'Student' : 'Teacher'}`}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === 'signup' && (
            <Input
              label="Full Name"
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          {mode === 'login' && isAdminLogin ? (
            <>
              <Input
                label="Admin Email"
                id="admin-email"
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <Input
                label="Admin Password"
                id="admin-password"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </>
          ) : (
            <>
              <Input
                label="Email Address"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <Input
                label="Password"
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </>
          )}

          {mode === 'signup' && (
            <div>
              <label className="text-medium-text text-sm font-medium mb-2 block">
                Choose Your Role
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    role === 'student'
                      ? 'bg-accent-cyan text-dark-bg'
                      : 'bg-dark-surface text-medium-text hover:bg-dark-bg'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('teacher')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    role === 'teacher'
                      ? 'bg-accent-cyan text-dark-bg'
                      : 'bg-dark-surface text-medium-text hover:bg-dark-bg'
                  }`}
                >
                  Teacher
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-danger text-sm text-center">{error}</p>}

          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            {mode === 'login' ? 'Login' : 'Sign Up'}
          </Button>
        </form>

        {!isAdminLogin && (
          <p className="text-center text-medium-text mt-6">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
            <button
              onClick={onSwitchMode}
              className="font-semibold text-accent-cyan hover:underline ml-2"
            >
              {mode === 'login' ? 'Sign Up' : 'Login'}
            </button>
          </p>
        )}
      </Card>
    </div>
  );
};
