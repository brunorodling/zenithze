import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, name: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('zenith_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, name: string) => {
    try {
      const userData = await storage.login(email, name);
      setUser(userData);
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      alert(`Erro ao fazer login: ${error.message}`);
    }
  };

  const logout = () => {
    storage.logout();
    setUser(null);
    navigate('/login');
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) return;
    try {
      const updatedUser = await storage.updateUser(user.id, data);
      setUser(updatedUser);
    } catch (error) {
      console.error('Update failed', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
