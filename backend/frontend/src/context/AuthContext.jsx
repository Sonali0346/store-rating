import { createContext, useContext, useEffect, useState } from 'react';
import { loginUser, registerUser } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = window.localStorage.getItem('store_rating_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => window.localStorage.getItem('store_rating_token'));

  useEffect(() => {
    if (user && token) {
      window.localStorage.setItem('store_rating_user', JSON.stringify(user));
      window.localStorage.setItem('store_rating_token', token);
    } else {
      window.localStorage.removeItem('store_rating_user');
      window.localStorage.removeItem('store_rating_token');
    }
  }, [user, token]);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    setUser(response.user);
    setToken(response.token);
    return response;
  };

  const register = async (data) => {
    const response = await registerUser(data);
    setUser(response.user);
    setToken(response.token);
    return response;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
