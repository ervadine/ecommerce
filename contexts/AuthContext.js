import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Mock user data
const MOCK_USERS = [
  {
    id: 'user_1',
    email: 'john@example.com',
    password: 'password123',
    name: 'John Doe',
    phone: '+1234567890',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    dateOfBirth: '1990-01-01',
    gender: 'male',
    preferences: {
      newsletter: true,
      pushNotifications: true,
      emailNotifications: true,
    },
  },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check for saved user session
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      // Simulate checking stored session
      const savedUser = null; // In real app, check AsyncStorage
      if (savedUser) {
        setUser(savedUser);
      }
    } catch (err) {
      console.error('Auth state check failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const foundUser = MOCK_USERS.find(u => u.email === email && u.password === password);
      
      if (foundUser) {
        const { password, ...userWithoutPassword } = foundUser;
        setUser(userWithoutPassword);
        return { success: true, user: userWithoutPassword };
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if user exists
      const existingUser = MOCK_USERS.find(u => u.email === userData.email);
      if (existingUser) {
        throw new Error('User already exists');
      }
      
      // Create new user
      const newUser = {
        id: `user_${Date.now()}`,
        ...userData,
        preferences: {
          newsletter: false,
          pushNotifications: true,
          emailNotifications: true,
        },
      };
      
      // In real app, save to backend
      MOCK_USERS.push({ ...newUser, password: userData.password });
      
      const { password, ...userWithoutPassword } = newUser;
      setUser(userWithoutPassword);
      return { success: true, user: userWithoutPassword };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    // In real app, clear stored session
  };

  const updateProfile = async (updatedData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUser(prev => ({ ...prev, ...updatedData }));
      return { success: true, user: { ...user, ...updatedData } };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};