
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('pro_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const getUsers = (): any[] => {
    const users = localStorage.getItem('app_users');
    return users ? JSON.parse(users) : [];
  };

  const login = async (username: string, password: string) => {
    // Giả lập delay mạng
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const users = getUsers();
    const foundUser = users.find(u => u.username === username && u.password === password);

    if (foundUser) {
      const loggedInUser: User = {
        id: foundUser.id,
        username: foundUser.username,
        email: foundUser.email
      };
      setUser(loggedInUser);
      localStorage.setItem('pro_user', JSON.stringify(loggedInUser));
      return { success: true, message: 'Login successful' };
    }
    
    return { success: false, message: 'Invalid username or password' };
  };

  const register = async (username: string, email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const users = getUsers();
    if (users.find(u => u.username === username)) {
      return { success: false, message: 'Username already exists' };
    }

    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      email,
      password
    };

    users.push(newUser);
    localStorage.setItem('app_users', JSON.stringify(users));
    return { success: true, message: 'Registration successful! Please login.' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pro_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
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
