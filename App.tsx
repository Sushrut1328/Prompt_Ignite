
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { BlogProvider } from './contexts/BlogContext';
import { ThemeProvider } from './contexts/ThemeContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PostPage from './pages/PostPage';
import EditorPage from './pages/EditorPage';
import DashboardPage from './pages/DashboardPage';
import AuthPage from './pages/AuthPage';
import ProtectedRoute from './components/ProtectedRoute';

const AnimatedBackground = () => (
  <div className="fixed inset-0 -z-10 bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-sky-950 dark:to-slate-800 animate-background-pan" style={{ backgroundSize: '200% 200%' }} />
);

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BlogProvider>
          <HashRouter>
            <div className="flex flex-col min-h-screen bg-transparent text-slate-800 dark:text-slate-200">
              <AnimatedBackground />
              <Navbar />
              <main className="flex-grow container mx-auto px-4 py-8">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/post/:postId" element={<PostPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route 
                    path="/new-post" 
                    element={
                      <ProtectedRoute>
                        <EditorPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/edit-post/:postId" 
                    element={
                      <ProtectedRoute>
                        <EditorPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/dashboard" 
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    } 
                  />
                </Routes>
              </main>
              <Footer />
            </div>
          </HashRouter>
        </BlogProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;