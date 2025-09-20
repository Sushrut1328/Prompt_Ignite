import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';

interface AuthContextType {
  currentUser: User | null;
  login: (username: string, password: string) => void;
  logout: () => void;
  signup: (username: string, password: string) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const item = window.localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_USER);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(error);
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem(LOCAL_STORAGE_KEYS.CURRENT_USER);
      }
    } catch (error) {
      console.error(error);
    }
  }, [currentUser]);
  
  const login = (username: string, password: string) => {
    const users: User[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.USERS) || '[]');
    const user = users.find(u => u.username === username);
    
    // In a real app, you would use hashed passwords
    if (user && user.password === password) {
      setCurrentUser({ id: user.id, username: user.username });
    } else {
      throw new Error("Invalid username or password");
    }
  };

  const signup = (username: string, password: string) => {
    if (password.length < 4) {
      throw new Error("Password must be at least 4 characters long.");
    }
    const users: User[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.USERS) || '[]');
    if (users.some(u => u.username === username)) {
      throw new Error("Username already exists");
    }
    const newUser: User = { id: Date.now().toString(), username, password };
    users.push(newUser);
    localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(users));
    setCurrentUser({ id: newUser.id, username: newUser.username });
  };
  
  const logout = () => {
    setCurrentUser(null);
  };
  
  const isAuthenticated = !!currentUser;

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, signup, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};