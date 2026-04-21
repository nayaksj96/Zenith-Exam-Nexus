import React from 'react';
import { Button } from './ui/Button';

export const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-dark-bg via-dark-surface to-brand-secondary/30 p-4 overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
      <div className="relative z-10 text-center animate-fade-in-up">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-4">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-pink">
            Zenith Exam Nexus
          </span>
        </h1>
        <p className="text-lg md:text-xl text-medium-text max-w-2xl mx-auto mb-8">
          The next generation platform for seamless examination and result management. Empowering educators and inspiring students.
        </p>
        <div className="flex justify-center gap-4">
          <Button onClick={() => onNavigate('login')} variant="primary" className="animate-pulse-glow">
            Get Started
          </Button>
          <Button onClick={() => onNavigate('signup')} variant="secondary">
            Sign Up
          </Button>
        </div>
      </div>
    </div>
  );
};