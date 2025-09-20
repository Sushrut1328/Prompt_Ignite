import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggleButton from './ThemeToggleButton';

const Navbar: React.FC = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white/80 dark:bg-slate-800/80 shadow-md sticky top-0 z-50 backdrop-blur-sm transition-colors duration-300">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center space-x-2">
              <svg className="h-8 w-8 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18c-2.305 0-4.408.867-6 2.292m0-14.25v14.25" />
              </svg>
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">BlogSpace</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
             <ThemeToggleButton />
            {isAuthenticated ? (
              <>
                <span className="hidden sm:inline text-slate-600 dark:text-slate-300">Welcome, {currentUser?.username}!</span>
                <Link to="/dashboard" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400 transition-colors duration-300 relative group">
                  <span>Dashboard</span>
                  <span className="absolute bottom-[-2px] left-0 w-0 h-0.5 bg-sky-500 transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <Link to="/new-post" className="bg-sky-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-sky-600 transition-all duration-[400ms] hover:-translate-y-0.5 shadow-sm hover:shadow-lg">
                  New Post
                </Link>
                <button onClick={handleLogout} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400 transition-colors duration-300 relative group">
                  <span>Logout</span>
                  <span className="absolute bottom-[-2px] left-0 w-0 h-0.5 bg-sky-500 transition-all duration-300 group-hover:w-full"></span>
                </button>
              </>
            ) : (
              <Link to="/auth" className="bg-sky-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-sky-600 transition-all duration-[400ms] hover:-translate-y-0.5 shadow-sm hover:shadow-lg">
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;