import React, { createContext, useContext } from 'react';

const AuthContext = createContext({
  user: null,
  token: null,
  isOrganizer: false,
  login: async () => {},
  logout: async () => {},
  loading: false,
});

export const AuthProvider = ({ children }) => {
  return (
    <AuthContext.Provider value={{ user: null, token: null, isOrganizer: false, login: async () => {}, logout: async () => {}, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
