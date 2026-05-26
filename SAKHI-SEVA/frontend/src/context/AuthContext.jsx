import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('sakhi-user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('sakhi-token') || null);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('sakhi-user', JSON.stringify(userData));
    localStorage.setItem('sakhi-token', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sakhi-user');
    localStorage.removeItem('sakhi-token');
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('sakhi-user', JSON.stringify(userData));
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'ngo';

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, isAdmin, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
