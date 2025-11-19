
import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string) => Promise<void>;
  signup: (username: string, pass: string, name: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for active session
    const sessionUser = localStorage.getItem('currentUser');
    if (sessionUser) {
      try {
        setUser(JSON.parse(sessionUser));
      } catch (error) {
        console.error("Failed to parse session user:", error);
        localStorage.removeItem('currentUser'); // Clear corrupt data
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, pass: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Admin Hardcoded Check
    if (username === 'admin' && pass === 'admin123') {
      const adminUser = { username: 'admin', name: 'Administrator' };
      setUser(adminUser);
      localStorage.setItem('currentUser', JSON.stringify(adminUser));
      return;
    }
    
    let users = [];
    try {
      const usersStr = localStorage.getItem('users');
      users = usersStr ? JSON.parse(usersStr) : [];
    } catch (error) {
      console.error("Failed to parse users list:", error);
      users = [];
    }
    
    const foundUser = users.find((u: any) => u.username === username && u.password === pass);
    
    if (foundUser) {
      const userData = { username: foundUser.username, name: foundUser.name };
      setUser(userData);
      localStorage.setItem('currentUser', JSON.stringify(userData));
    } else {
      throw new Error("Invalid username or password.");
    }
  };

  const signup = async (username: string, pass: string, name: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (username === 'admin') {
        throw new Error("Username 'admin' is reserved.");
    }

    let users = [];
    try {
      const usersStr = localStorage.getItem('users');
      users = usersStr ? JSON.parse(usersStr) : [];
    } catch (error) {
      console.error("Failed to parse users list:", error);
      users = [];
    }

    if (users.find((u: any) => u.username === username)) {
      throw new Error("Username already exists.");
    }

    const newUser = { username, password: pass, name };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    const userData = { username, name };
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
